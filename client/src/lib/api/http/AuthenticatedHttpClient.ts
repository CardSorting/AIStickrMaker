import { createClient } from '@supabase/supabase-js';
import { IAuthenticatedHttpClient } from "../interfaces/IHttpClient";
import { HttpClient } from "./HttpClient";
import { useMemo } from "react";

// Initialize Supabase client
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
);

export function useAuthenticatedHttpClient(): IAuthenticatedHttpClient {
  const httpClient = useMemo(() => new HttpClient(), []);

  return useMemo(() => ({
    async getToken() {
      const { data: { session } } = await supabase.auth.getSession();
      return session?.access_token || null;
    },

    async get(url: string) {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error("Authentication required");
      }
      return httpClient.get(url, session.access_token);
    },

    async post(url: string, data?: any) {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error("Authentication required");
      }
      return httpClient.post(url, data, session.access_token);
    },

    async put(url: string, data?: any) {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error("Authentication required");
      }
      return httpClient.put(url, data, session.access_token);
    },

    async delete(url: string) {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error("Authentication required");
      }
      return httpClient.delete(url, session.access_token);
    }
  }), [httpClient]);
}
