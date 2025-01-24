import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Sparkles } from "lucide-react";
import { PromptBuilder } from "./PromptBuilder";
import { usePromptBuilder } from "@/hooks/usePromptBuilder";
import { PromptMode } from "@/types/prompt";

interface PromptFormProps {
  onSubmit: (prompt: string) => void;
  isGenerating: boolean;
}

export const PromptForm = ({ onSubmit, isGenerating }: PromptFormProps) => {
  const { mode, setMode, form, handleSubmit, resetForm } = usePromptBuilder({
    onSubmit,
    isGenerating,
  });

  const handleTabChange = (value: string) => {
    setMode(value as PromptMode);
  };

  return (
    <Tabs value={mode} onValueChange={handleTabChange} className="w-full">
      <TabsList className="grid w-full grid-cols-2 mb-4">
        <TabsTrigger value="text">Text Input</TabsTrigger>
        <TabsTrigger value="builder">Prompt Builder</TabsTrigger>
      </TabsList>

      <Form {...form}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <TabsContent value="text">
            <div className="flex gap-2">
              <Input
                placeholder="Describe your sticker idea..."
                {...form.register("prompt")}
                disabled={isGenerating}
              />
              <Button 
                type="submit" 
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating</>
                ) : (
                  <><Sparkles className="mr-2 h-4 w-4" /> Generate</>
                )}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="builder">
            <PromptBuilder 
              form={form} 
              onSubmit={handleSubmit} 
              isGenerating={isGenerating} 
            />
          </TabsContent>
        </form>
      </Form>
    </Tabs>
  );
};
