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
      if (!data || ["completed", "failed"].includes(data.state)) {
        return false;
      }
      return 1000; // Poll every second for active jobs
    },
    retry: false,
  });

  // Clear active job when completed or failed
  useEffect(() => {
    if (jobStatus?.state === "completed" || jobStatus?.state === "failed") {
      setActiveJobId(null);
    }
  }, [jobStatus?.state]);

  // Compute overall status and progress
  const status = jobStatus?.state || (generateMutation.isPending ? "pending" : "idle");
  const progress = jobStatus?.progress || 0;
  const error = generateMutation.error || jobError;
  const isLoading = generateMutation.isPending || isLoadingStatus;

  // Helper function to get human-readable status
  const getStatusMessage = () => {
    switch (status) {
      case "pending":
        return "Initializing...";
      case "active":
        if (progress === 25) return "Generating image...";
        if (progress === 50) return "Downloading image...";
        if (progress === 75) return "Uploading image...";
        if (progress === 90) return "Finalizing...";
        return "Processing...";
      case "completed":
        return "Completed";
      case "failed":
        return `Failed: ${jobStatus?.failedReason || "Unknown error"}`;
      case "retrying":
        return "Retrying...";
      default:
        return "Ready";
    }
  };

  return {
    generateSticker: generateMutation.mutate,
    status,
    statusMessage: getStatusMessage(),
    progress,
    error,
    isLoading,
    isGenerating: status !== "idle" && status !== "completed" && status !== "failed",
  };
}
