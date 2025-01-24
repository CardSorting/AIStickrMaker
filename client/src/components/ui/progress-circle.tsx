import { cn } from "@/lib/utils";

interface ProgressCircleProps {
  value: number;
  size?: "sm" | "md" | "lg";
  className?: string;
  children?: React.ReactNode;
}

const sizeClasses = {
  sm: "w-16 h-16",
  md: "w-24 h-24",
  lg: "w-32 h-32"
};

export function ProgressCircle({ 
  value, 
  size = "md", 
  className,
  children 
}: ProgressCircleProps) {
  const radius = size === "lg" ? 58 : size === "md" ? 42 : 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className={cn(
      "relative inline-flex items-center justify-center",
      sizeClasses[size],
      className
    )}>
      <svg className="w-full h-full -rotate-90">
        {/* Background circle */}
        <circle
          className="text-muted-foreground/20"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          r={radius}
          cx="50%"
          cy="50%"
        />
        {/* Progress circle */}
        <circle
          className="text-primary transition-all duration-500 ease-in-out"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          r={radius}
          cx="50%"
          cy="50%"
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex items-center justify-center">
          {children}
        </div>
      )}
    </div>
  );
}
