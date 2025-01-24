import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { useApi } from "@/lib/api";
import { Loader2, Upload } from "lucide-react";
import { useRef } from "react";
import { useAuth } from "@clerk/clerk-react";
import { PromptForm } from "@/components/prompt/PromptForm";
import { ProfileHeader } from "@/components/social/ProfileHeader";
import { StickerGrid } from "@/components/social/StickerGrid";
import { useSocial } from "@/hooks/useSocial";

export default function Dashboard() {
  const { toast } = useToast();
  const { isLoaded: isAuthLoaded, isSignedIn, userId } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const api = useApi();
  
  const {
    profile,
    isLoading,
    error,
    refetchProfile,
  } = useSocial();

  const uploadMutation = useMutation({
    mutationFn: (file: File) => api.uploadImage(file),
    onSuccess: () => {
      refetchProfile();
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

  const generateMutation = useMutation({
    mutationFn: (prompt: string) => api.generateSticker(prompt),
    onSuccess: () => {
      refetchProfile();
      toast({
        title: "Sticker generated!",
        description: "Your new sticker is ready to download.",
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

        {!isAuthLoaded ? (
          <Card>
            <CardContent className="py-6 text-center">
              <Loader2 className="h-5 w-5 animate-spin mx-auto" />
              <p className="text-muted-foreground mt-2">Loading...</p>
            </CardContent>
          </Card>
        ) : !isSignedIn ? (
          <Card>
            <CardContent className="py-6 text-center">
              <p className="text-muted-foreground mb-4">Please sign in to create stickers</p>
              <Button variant="outline" onClick={() => window.location.href = "/sign-in"}>
                Sign In
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {/* Profile Section */}
            <ProfileHeader userId={userId!} isOwnProfile />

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

                  <PromptForm
                    onSubmit={(prompt) => generateMutation.mutate(prompt)}
                    isGenerating={generateMutation.isPending}
                  />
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
                  {error instanceof Error ? error.message : "Failed to load stickers"}
                </p>
                <Button onClick={() => refetchProfile()}>Try Again</Button>
              </div>
            ) : (
              <StickerGrid
                stickers={profile?.stickers || []}
                onDownload={handleDownload}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
