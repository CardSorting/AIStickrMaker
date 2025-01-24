import { useMemo } from "react";
import { IApiClient } from "./interfaces/IApiServices";
import { useAuthenticatedHttpClient } from "./http/AuthenticatedHttpClient";
import { StickerService } from "./services/StickerService";
import { ProfileService } from "./services/ProfileService";
import { CategoryService } from "./services/CategoryService";
import { TagService } from "./services/TagService";
import { FeedService } from "./services/FeedService";

export function useApiClient(): IApiClient {
  const http = useAuthenticatedHttpClient();

  return useMemo(() => ({
    stickers: new StickerService(http),
    profiles: new ProfileService(http),
    categories: new CategoryService(http),
    tags: new TagService(http),
    feed: new FeedService(http)
  }), [http]);
}

// Re-export interfaces for convenience
export type { IApiClient } from "./interfaces/IApiServices";
export type { IAuthenticatedHttpClient } from "./interfaces/IHttpClient";
