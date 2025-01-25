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
  const initialLoadCompleteRef = useRef(false);

  const loadStickers = useCallback(async (isInitialLoad = false) => {
    // Don't load if auth is still loading or no session
    if (isAuthLoading || !session) {
      return Promise.reject(new Error("Not authenticated"));
    }

    // For refresh calls, ensure initial load is complete
    if (!isInitialLoad && !initialLoadCompleteRef.current) {
      return Promise.reject(new Error("Initial load not complete"));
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
        if (isInitialLoad) {
          initialLoadCompleteRef.current = true;
        }
      }
      return response;
    } catch (err) {
      if (mounted.current) {
        const errorMessage = err instanceof Error ? err.message : "Failed to load stickers";
        setError(errorMessage);
        console.error('Failed to load stickers:', err);
      }
      throw err;
    } finally {
      if (mounted.current) {
        loadingRef.current = false;
        setIsLoading(false);
      }
    }
  }, [isAuthLoading, session]); // Only depend on auth state, not api

  // Debounced refresh function to prevent rapid successive calls
  const refresh = useCallback(() => {
    if (!mounted.current) {
      return Promise.reject(new Error("Component unmounted"));
    }

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    return new Promise((resolve, reject) => {
      timeoutRef.current = setTimeout(() => {
        loadStickers(false)
          .then(resolve)
          .catch((err: unknown) => {
            if (err instanceof Error && err.message === "Request already in progress") {
              console.warn("Refresh skipped: Request already in progress");
            } else {
              reject(err instanceof Error ? err : new Error("Failed to refresh stickers"));
            }
          });
      }, 1000);
    });
  }, [loadStickers]);

  // Load stickers when auth is ready and we have a session
  useEffect(() => {
    mounted.current = true;
    loadingRef.current = false;
    initialLoadCompleteRef.current = false;

    const initialLoad = async () => {
      if (!isAuthLoading && session) {
        try {
          await loadStickers(true);
        } catch (err) {
          // Error already handled in loadStickers
          if (err instanceof Error && err.message !== "Request already in progress") {
            console.error('Failed to load stickers:', err);
          }
        }
      }
    };

    initialLoad();

    return () => {
      mounted.current = false;
      loadingRef.current = false;
      initialLoadCompleteRef.current = false;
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
