import { User, MappedUser } from "../types";

export interface DiscoveryResponse {
  users: MappedUser[];
  nextCursor?: string;
}

export interface IDiscoveryService {
  getUsers(currentUserId: string, cursor?: string, limit?: number): Promise<DiscoveryResponse>;
}
