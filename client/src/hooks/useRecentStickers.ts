import { useState, useCallback, useEffect, useRef } from "react";
import { CuratedSticker } from "@/types/categorization";
import { useApi } from "@/lib/api";
import { useAuth } from "@/providers/SupabaseAuthProvider";

export function useRecentStickers() {
  const api = useApi();
  const { isLoading: isAuthLoading, session } = useAuth();
  const [stickers, setStickers] = useState<CuratedSticker[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const loadingRef = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout>();

  const loadStickers = useCallback(async () => {
    // Prevent concurrent requests
    if (loadingRef.current) {
      return Promise.reject(new Error("Request already in progress"));
    }

    // Clear any pending timeouts
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    try {
      loadingRef.current = true;
      setIsLoading(true);
      setError(null);
      const response = await api.getRecentStickers() as { stickers: CuratedSticker[] };
      setStickers(response.stickers);
      return response; // Return for promise chaining
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load stickers";
      setError(errorMessage);
      throw err; // Re-throw for error handling upstream
    } finally {
      loadingRef.current = false;
      setIsLoading(false);
    }
  }, [api]);

  // Debounced refresh function to prevent rapid successive calls
  const refresh = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    return new Promise((resolve, reject) => {
      timeoutRef.current = setTimeout(() => {
        loadStickers()
          .then(resolve)
          .catch(reject);
      }, 1000); // 1 second debounce
    });
  }, [loadStickers]);

  // Load stickers when auth is ready and we have a session
  useEffect(() => {
    if (!isAuthLoading && session) {
      loadStickers().catch(console.error); // Handle initial load error silently
    }
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [isAuthLoading, session]); // Reload when auth state changes

  return {
    stickers,
    isLoading,
    error,
    refresh
  };
}
