// Main API client hook
export { useApiClient } from './ApiClient';
export type { IApiClient } from './ApiClient';

// Service interfaces
export type {
  IStickerService,
  IProfileService,
  ICategoryService,
  ITagService,
  IFeedService
} from './interfaces/IApiServices';

// HTTP interfaces
export type {
  IHttpClient,
  IAuthenticatedHttpClient
} from './interfaces/IHttpClient';

// Service implementations
export { StickerService } from './services/StickerService';
export { ProfileService } from './services/ProfileService';
export { CategoryService } from './services/CategoryService';
export { TagService } from './services/TagService';
export { FeedService } from './services/FeedService';

// Base classes
export { BaseService } from './services/BaseService';
export { HttpClient } from './http/HttpClient';
export { useAuthenticatedHttpClient } from './http/AuthenticatedHttpClient';
