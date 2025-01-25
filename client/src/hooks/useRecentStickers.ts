import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CuratedSticker } from "@/types/categorization";
import { useApi } from "@/lib/api";
import { useAuth } from "@/providers/SupabaseAuthProvider";

export function useRecentStickers() {
  const api = useApi();
  const { isLoading: isAuthLoading, session } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['recentStickers', session?.user?.id],
    queryFn: async () => {
      if (!session) {
        return { stickers: [] };
      }
      try {
        const response = await api.getRecentStickers() as { stickers: CuratedSticker[] };
        return response;
      } catch (err) {
        console.error('Failed to load stickers:', err);
        return { stickers: [] };
      }
    },
    enabled: !isAuthLoading,
    staleTime: 1000, // Consider data fresh for 1 second
    retry: 1, // Only retry once
    initialData: { stickers: [] }
  });

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ['recentStickers', session?.user?.id] });
    return refetch();
  };

  return {
    stickers: data.stickers,
    isLoading,
    error: error instanceof Error ? error.message : null,
    refresh
  };
}
