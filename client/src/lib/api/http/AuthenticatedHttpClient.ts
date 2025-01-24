import { useAuth } from "@clerk/clerk-react";
import { IAuthenticatedHttpClient } from "../interfaces/IHttpClient";
import { HttpClient } from "./HttpClient";
import { useMemo } from "react";

export function useAuthenticatedHttpClient(): IAuthenticatedHttpClient {
  const { getToken } = useAuth();
  const httpClient = useMemo(() => new HttpClient(), []);

  const getAuthToken = async () => {
    const token = await getToken();
    if (!token) {
      throw new Error("Authentication required");
    }
    return token;
  };

  return useMemo(() => ({
    async getToken() {
      return getToken();
    },

    async get(url: string) {
      const token = await getAuthToken();
      return httpClient.get(url, token);
    },

    async post(url: string, data?: any) {
      const token = await getAuthToken();
      return httpClient.post(url, data, token);
    },

    async put(url: string, data?: any) {
      const token = await getAuthToken();
      return httpClient.put(url, data, token);
    },

    async delete(url: string) {
      const token = await getAuthToken();
      return httpClient.delete(url, token);
    }
  }), [getToken, httpClient]);
}
