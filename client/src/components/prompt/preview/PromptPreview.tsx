import { Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { motion } from "framer-motion";
import { promptBuilderStyles as styles } from "../styles/prompt-builder";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { UsePromptProgressReturn } from "@/hooks/usePromptProgress";
import { PromptSection } from "@/types/promptBuilder";

interface PromptPreviewProps {
  progress: UsePromptProgressReturn;
  activeSection: PromptSection;
  activeFieldKey: string;
  promptText: string;
}

export const PromptPreview = ({
  progress,
  activeSection,
  activeFieldKey,
  promptText
}: PromptPreviewProps) => {
  const segments = progress.parsePromptText(promptText, activeFieldKey).filter((segment): segment is NonNullable<typeof segment> => segment !== null);
  const completedCount = progress.getCompletedFieldsCount();
  const totalCount = progress.getTotalFieldsCount();
  const progressValue = progress.getProgress();

  return (
    <div className={styles.preview.wrapper}>
      <div className={styles.preview.gradient.background} />
      <div className={styles.preview.content}>
        <div className={styles.preview.header.container}>
          <div className={styles.preview.header.titleWrapper}>
            <h3 className={styles.preview.header.title}>
              {activeSection.title}
            </h3>
            <div className={styles.preview.header.progressWrapper}>
              <Progress 
                value={progressValue}
                className={styles.preview.header.progress}
              />
              <span className={styles.preview.header.count}>
                {completedCount} / {totalCount}
              </span>
            </div>
          </div>
          <p className={styles.preview.description}>{activeSection.description}</p>
        </div>

        <div className={styles.promptPreview.container}>
          <div className={styles.preview.gradient.conic} />
          
          <div className={styles.promptPreview.header.container}>
            <div className={styles.promptPreview.header.titleWrapper}>
              <h4 className={styles.promptPreview.header.title}>Prompt Preview</h4>
              <Tooltip>
                <TooltipTrigger>
                  <Info className={styles.promptPreview.header.infoIcon} />
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-sm">Your sticker prompt will be constructed from these elements</p>
                </TooltipContent>
              </Tooltip>
            </div>
            <div className={styles.promptPreview.header.titleWrapper}>
              <span className={styles.promptPreview.header.fieldKey}>
                {activeFieldKey}
              </span>
            </div>
          </div>

          <p className={styles.promptPreview.content}>
            {segments.map((segment, index) => {
              if (segment && segment.type === 'field') {
                const bgColorClass = segment.isActive
                  ? "bg-primary/20 ring-2 ring-primary/50 ring-offset-2 ring-offset-background"
                  : segment.hasValue
                    ? `${activeSection.theme.segment.selected} border border-secondary/50 font-semibold font-mono rounded-md`
                    : "bg-muted/50";

                return (
                  <span key={index} className={styles.promptPreview.segment.wrapper}>
                    <motion.span
                      layoutId={segment.isActive ? "active-segment" : undefined}
                      className={cn(
                        "px-3 py-1 rounded-md font-semibold transition-all duration-300 text-foreground",
                        bgColorClass
                      )}
                    >
                      <span className="inline-block">{segment.key.toUpperCase()}</span>
                    </motion.span>
                    {segment.value && (
                      <span className={styles.promptPreview.segment.value}>
                        {segment.value}
                      </span>
                    )}
                  </span>
                );
              }

              return segment && segment.type === 'text' && segment.content ? (
                <span key={index} className={styles.promptPreview.segment.text}>
                  {segment.content}
                </span>
              ) : null;
            })}
          </p>
        </div>
      </div>
    </div>
  );
};
