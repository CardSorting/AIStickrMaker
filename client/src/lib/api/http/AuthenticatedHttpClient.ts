import { useAuth, useSession } from "@clerk/clerk-react";
import { IAuthenticatedHttpClient } from "../interfaces/IHttpClient";
import { HttpClient } from "./HttpClient";
import { useMemo } from "react";

export function useAuthenticatedHttpClient(): IAuthenticatedHttpClient {
  const { getToken } = useAuth();
  const { session } = useSession();
  const httpClient = useMemo(() => new HttpClient(), []);

  return useMemo(() => ({
    async getToken() {
      // Let Clerk handle token management
      return getToken();
    },

    async get(url: string) {
      // Clerk will handle token caching and refresh
      const token = await getToken();
      if (!token || !session?.status) {
        throw new Error("Authentication required");
      }
      return httpClient.get(url, token);
    },

    async post(url: string, data?: any) {
      const token = await getToken();
      if (!token || !session?.status) {
        throw new Error("Authentication required");
      }
      return httpClient.post(url, data, token);
    },

    async put(url: string, data?: any) {
      const token = await getToken();
      if (!token || !session?.status) {
        throw new Error("Authentication required");
      }
      return httpClient.put(url, data, token);
    },

    async delete(url: string) {
      const token = await getToken();
      if (!token || !session?.status) {
        throw new Error("Authentication required");
      }
      return httpClient.delete(url, token);
    }
  }), [getToken, session?.status, httpClient]);
}
