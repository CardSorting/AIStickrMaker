import { AuthMetadata } from './auth';

declare global {
  namespace Express {
    interface Request {
      auth?: AuthMetadata;
    }
  }
}
