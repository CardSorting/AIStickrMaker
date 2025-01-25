import { useState, useCallback, useEffect, useRef } from "react";
import { CuratedSticker } from "@/types/categorization";
import { useApi } from "@/lib/api";
import { useAuth } from "@/providers/SupabaseAuthProvider";

export function useRecentStickers() {
  const api = useApi();
  const { isLoading: isAuthLoading, session } = useAuth();
  const [stickers, setStickers] = useState<CuratedSticker[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loadingRef = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout>();
  const mounted = useRef(false);

  const loadStickers = useCallback(async () => {
    // Don't load if auth is still loading or no session
    if (isAuthLoading || !session) {
      return Promise.reject(new Error("Not authenticated"));
    }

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
      if (mounted.current) {
        setStickers(response.stickers);
      }
      return response; // Return for promise chaining
    } catch (err) {
      if (mounted.current) {
        const errorMessage = err instanceof Error ? err.message : "Failed to load stickers";
        setError(errorMessage);
      }
      throw err; // Re-throw for error handling upstream
    } finally {
      if (mounted.current) {
        loadingRef.current = false;
        setIsLoading(false);
      }
    }
  }, [isAuthLoading, session]); // Only depend on auth state, not api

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
    mounted.current = true;

    const initialLoad = async () => {
      if (!isAuthLoading && session) {
        try {
          await loadStickers();
        } catch (err) {
          // Error already handled in loadStickers
          console.error('Failed to load stickers:', err);
        }
      }
    };

    initialLoad();

    return () => {
      mounted.current = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [isAuthLoading, session, loadStickers]);

  return {
    stickers,
    isLoading,
    error,
    refresh
  };
}
