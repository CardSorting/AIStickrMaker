import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Sparkles } from "lucide-react";
import { PromptBuilder } from "./PromptBuilder";
import { usePromptBuilder } from "@/hooks/usePromptBuilder";
import { usePromptFormTabs } from "@/hooks/usePromptFormTabs";
import { promptFormStyles as styles } from "./styles/prompt-form";

interface PromptFormProps {
  onSubmit: (prompt: string) => void;
  isGenerating: boolean;
}

export const PromptForm = ({ onSubmit, isGenerating }: PromptFormProps) => {
  const { mode, setMode, form, handleSubmit } = usePromptBuilder({
    onSubmit,
    isGenerating,
  });

  const { currentMode, handleTabChange, buttonState, isDisabled } = usePromptFormTabs({
    mode,
    setMode,
    form,
    isGenerating
  });

  return (
    <Tabs value={currentMode} onValueChange={handleTabChange} className={styles.container}>
      <TabsList className={styles.tabsList}>
        <TabsTrigger value="text">Text Input</TabsTrigger>
        <TabsTrigger value="builder">Prompt Builder</TabsTrigger>
      </TabsList>

      <Form {...form}>
        <form onSubmit={handleSubmit} className={styles.form}>
          <TabsContent value="text">
            <div className={styles.textInput.container}>
              <Input
                placeholder="Describe your sticker idea..."
                {...form.register("prompt")}
                disabled={isDisabled}
              />
              <Button 
                type="submit" 
                disabled={isDisabled}
              >
                {isGenerating ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className={buttonState.iconClassName} />
                    <span>{buttonState.text}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Sparkles className={buttonState.iconClassName} />
                    <span>{buttonState.text}</span>
                  </div>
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
