import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { useApi } from "@/lib/api";
import { Loader2, Upload } from "lucide-react";
import { useRef, useEffect } from "react";
import { useStickerGeneration } from "@/hooks/useStickerGeneration";
import { useAuth } from "@/providers/SupabaseAuthProvider";
import { PromptForm } from "@/components/prompt/PromptForm";
import { StickerCard } from "@/components/social/StickerCard";
import { useRecentStickers } from "@/hooks/useRecentStickers";

export default function Dashboard() {
  const { toast } = useToast();
  const { user, isLoading: isAuthLoading } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const api = useApi();
  
  const {
    isLoading,
    error,
    stickers,
    refresh: refetchRecent,
  } = useRecentStickers();

  const uploadMutation = useMutation({
    mutationFn: (file: File) => api.uploadImage(file),
    onSuccess: () => {
      refetchRecent();
      toast({
        title: "Image uploaded!",
        description: "Your image has been analyzed and converted to a sticker.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const {
    generateSticker,
    status,
    statusMessage,
    progress,
    error: generationError,
    isGenerating
  } = useStickerGeneration();

  // Handle errors and status changes
  useEffect(() => {
    // Show generation error toast
    if (generationError) {
      toast({
        title: "Error",
        description: generationError instanceof Error ? generationError.message : "Failed to generate sticker",
        variant: "destructive",
      });
      return;
    }

    // Handle status changes
    if (status === "completed") {
      // Use a single timeout for both refetch and toast
      const timer = setTimeout(() => {
        refetchRecent()
          .then(() => {
            toast({
              title: "Sticker generated!",
              description: "Your new sticker is ready to download.",
            });
          })
          .catch(() => {
            // Silently handle refetch error to prevent loops
            console.error("Failed to refetch stickers after completion");
          });
      }, 1000);

      return () => clearTimeout(timer);
    }

    // Handle failure states
    if (status === "failed") {
      toast({
        title: "Generation failed",
        description: "Failed to generate sticker. Please try again.",
        variant: "destructive",
      });
    }
  }, [status, generationError, toast, refetchRecent]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      uploadMutation.mutate(file);
    }
  };

  const handleDownload = (url: string) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = "sticker.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
            AI Sticker Generator
          </h1>
          <p className="text-muted-foreground">
            Create amazing stickers using DALL-E 3 AI
          </p>
        </div>

        {isAuthLoading ? (
          <Card>
            <CardContent className="py-6 text-center">
              <Loader2 className="h-5 w-5 animate-spin mx-auto" />
              <p className="text-muted-foreground mt-2">Loading...</p>
            </CardContent>
          </Card>
        ) : !user ? (
          <Card>
            <CardContent className="py-6 text-center">
              <p className="text-muted-foreground mb-4">Please sign in to create stickers</p>
              <Button variant="outline" onClick={() => window.location.href = "/auth"}>
                Sign In
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {/* Sticker Creation Section */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col gap-4">
                  <div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      accept="image/*"
                      onChange={handleFileUpload}
                    />
                    <Button 
                      className="w-full"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadMutation.isPending}
                    >
                      {uploadMutation.isPending ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing Image</>
                      ) : (
                        <><Upload className="mr-2 h-4 w-4" /> Upload Photo</>
                      )}
                    </Button>
                  </div>

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-background px-2 text-muted-foreground">
                        Or
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <PromptForm
                      onSubmit={generateSticker}
                      isGenerating={isGenerating}
                    />
                    
                    {isGenerating && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{statusMessage}</span>
                          <span className="text-muted-foreground">{progress}%</span>
                        </div>
                        <div className="h-2 bg-secondary rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-primary transition-all duration-500 ease-out"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stickers Grid Section */}
            {isLoading ? (
              <div className="text-center py-12">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                <p className="text-muted-foreground">Loading stickers...</p>
              </div>
            ) : error ? (
              <div className="text-center py-12 bg-background rounded-lg border">
                <p className="text-muted-foreground mb-4">
                  {typeof error === 'string' ? error : "Failed to load stickers"}
                </p>
                <Button onClick={() => refetchRecent()}>Try Again</Button>
              </div>
            ) : !stickers ? (
              <div className="text-center py-12 bg-background rounded-lg border">
                <p className="text-muted-foreground mb-4">
                  Unable to load stickers
                </p>
                <Button onClick={() => refetchRecent()}>Try Again</Button>
              </div>
            ) : stickers.length === 0 ? (
              <div className="text-center py-12 bg-background rounded-lg border">
                <p className="text-muted-foreground mb-4">
                  No stickers yet. Create your first sticker above!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {stickers.map((sticker) => (
                  <StickerCard
                    key={sticker.id}
                    sticker={sticker}
                    onDownload={handleDownload}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
