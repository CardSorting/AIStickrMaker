import { useState, useCallback, useEffect } from "react";
import { CuratedSticker } from "@/types/categorization";
import { useApi } from "@/lib/api";

export function useRecentStickers() {
  const api = useApi();
  const [stickers, setStickers] = useState<CuratedSticker[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStickers = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await api.getRecentStickers();
      setStickers(response.stickers);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load stickers");
    } finally {
      setIsLoading(false);
    }
  }, [api]);

  // Load stickers on mount only
  useEffect(() => {
    loadStickers();
  }, []); // Empty dependency array to run only on mount

  return {
    stickers,
    isLoading,
    error,
    refresh: loadStickers
  };
}
