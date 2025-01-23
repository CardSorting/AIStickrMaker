import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import { generateSticker, getRecentStickers, uploadImage } from "@/lib/api";
import { Loader2, Download, Sparkles, Upload } from "lucide-react";
import { useState, useRef } from "react";

type FormData = {
  prompt: string;
};

export default function Home() {
  const { toast } = useToast();
  const [selectedSticker, setSelectedSticker] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormData>({
    defaultValues: {
      prompt: "",
    },
  });

  const { data: recentStickers, refetch: refetchStickers } = useQuery({
    queryKey: ["/api/stickers/recent"],
  });

  const uploadMutation = useMutation({
    mutationFn: uploadImage,
    onSuccess: () => {
      refetchStickers();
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
    mutationFn: generateSticker,
    onSuccess: () => {
      refetchStickers();
      form.reset();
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

  const onSubmit = (data: FormData) => {
    generateMutation.mutate(data.prompt);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      uploadMutation.mutate(file);
    }
  };

  const downloadSticker = (url: string) => {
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

        <div className="grid gap-6">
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

                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Describe your sticker idea..."
                        {...form.register("prompt")}
                        disabled={generateMutation.isPending}
                      />
                      <Button 
                        type="submit" 
                        disabled={generateMutation.isPending}
                      >
                        {generateMutation.isPending ? (
                          <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating</>
                        ) : (
                          <><Sparkles className="mr-2 h-4 w-4" /> Generate</>
                        )}
                      </Button>
                    </div>
                  </form>
                </Form>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentStickers?.map((sticker: { id: string, url: string, prompt: string }) => (
            <Card 
              key={sticker.id}
              className={`cursor-pointer transition-all ${
                selectedSticker === sticker.url ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => setSelectedSticker(sticker.url)}
            >
              <CardContent className="p-4 space-y-2">
                <img 
                  src={sticker.url} 
                  alt={sticker.prompt}
                  className="w-full h-48 object-cover rounded-lg"
                />
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {sticker.prompt}
                </p>
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={(e) => {
                    e.stopPropagation();
                    downloadSticker(sticker.url);
                  }}
                >
                  <Download className="mr-2 h-4 w-4" /> Download
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}