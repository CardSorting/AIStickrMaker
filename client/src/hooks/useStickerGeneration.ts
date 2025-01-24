import { useApi } from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Query } from "@tanstack/react-query";

interface JobStatus {
  id: string;
  state: string;
  progress: number;
  failedReason?: string;
}

interface GenerateResponse {
  id: string;
  jobId: string;
  status: string;
}

export function useStickerGeneration() {
  const api = useApi();
  const queryClient = useQueryClient();
  const [activeJobId, setActiveJobId] = useState<string | null>(null);

  // Mutation for generating stickers
  const generateMutation = useMutation({
    mutationFn: async (prompt: string) => {
      const response = await api.generateSticker(prompt);
      setActiveJobId(response.jobId);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/stickers/recent"] });
    },
  });

  // Query for job status
  const {
    data: jobStatus,
    error: jobError,
    isLoading: isLoadingStatus,
  } = useQuery<JobStatus>({
    queryKey: ["jobStatus", activeJobId],
    queryFn: () => api.getJobStatus(activeJobId!),
    enabled: !!activeJobId,
    refetchInterval: (query: Query<JobStatus, Error>) => {
      const data = query.state.data;
      
      // Keep polling briefly even after completion to ensure UI updates
      if (!data) return false;
      
      if (["completed", "failed"].includes(data.state)) {
        const completedAt = query.state.dataUpdatedAt;
        const timeSinceCompletion = Date.now() - completedAt;
        // Keep polling for 2 seconds after completion
        return timeSinceCompletion < 2000 ? 500 : false;
      }

      // Calculate backoff based on attempts and progress
      const attempts = query.state.dataUpdateCount || 0;
      const baseInterval = 1000; // Start with 1 second
      const maxInterval = 5000; // Cap at 5 seconds
      
      // Exponential backoff with progress-based adjustment
      let interval = Math.min(
        baseInterval * Math.pow(1.5, Math.floor(attempts / 3)), // Increase interval every 3 attempts
        maxInterval
      );

      // Adjust interval based on progress
      if (data.progress >= 75) {
        interval = Math.max(interval / 2, baseInterval); // Speed up polling in final stages
      } else if (data.progress <= 25) {
        interval = Math.min(interval * 1.5, maxInterval); // Slow down polling in early stages
      }

      return interval;
    },
    retry: false,
    // Keep data around briefly after query is disabled
    gcTime: 2000,
  });

  // Handle job completion and cleanup
  useEffect(() => {
    if (jobStatus?.state === "completed" || jobStatus?.state === "failed") {
      // Invalidate recent stickers query to show new sticker
      if (jobStatus.state === "completed") {
        queryClient.invalidateQueries({ queryKey: ["/api/stickers/recent"] });
      }
      
      // Clear active job after a short delay to allow UI to update
      const timer = setTimeout(() => {
        setActiveJobId(null);
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [jobStatus?.state, queryClient]);

  // Enhanced status computation with error handling
  const status = jobStatus?.state || (generateMutation.isPending ? "pending" : "idle");
  const progress = jobStatus?.progress || 0;
  const error = generateMutation.error || jobError;
  const isLoading = generateMutation.isPending || isLoadingStatus;
  const hasError = !!error || jobStatus?.state === "failed";

  // Enhanced status message with more detail
  const getStatusMessage = () => {
    switch (status) {
      case "pending":
        return "Initializing sticker generation...";
      case "active":
        if (progress === 25) return "Creating your sticker with AI...";
        if (progress === 50) return "Preparing your sticker...";
        if (progress === 75) return "Almost there! Saving your sticker...";
        if (progress === 90) return "Just a moment! Finalizing...";
        return `Processing your sticker (${progress}%)...`;
      case "completed":
        return "Your sticker is ready!";
      case "failed":
        const errorMsg = jobStatus?.failedReason || "Unknown error";
        return `Generation failed: ${errorMsg}. Please try again.`;
      case "retrying":
        return "Retrying generation...";
      default:
        return "Ready to create your sticker";
    }
  };

  return {
    generateSticker: generateMutation.mutate,
    status,
    statusMessage: getStatusMessage(),
    progress,
    error,
    isLoading,
    hasError,
    isGenerating: status !== "idle" && status !== "completed" && status !== "failed",
    // Add retry capability
    retry: () => {
      if (hasError) {
        generateMutation.reset();
        setActiveJobId(null);
      }
    }
  };
}
