import { db } from "@db";
import { stickers } from "@db/schema";
import { eq } from "drizzle-orm";
import { IStateManager } from "../interfaces/IQueueService";

export class DbStateManager implements IStateManager {
  async updateStatus(stickerId: string, status: string, error?: string): Promise<void> {
    try {
      const updateData: any = { status };
      if (error) {
        updateData.error = error;
      }

      await db.update(stickers)
        .set(updateData)
        .where(eq(stickers.id, stickerId));

      console.log(`Updated sticker ${stickerId} status to ${status}${error ? ` with error: ${error}` : ''}`);
    } catch (err) {
      console.error(`Failed to update sticker ${stickerId} status:`, err);
      throw err;
    }
  }

  async getStatus(stickerId: string): Promise<string> {
    try {
      const result = await db.query.stickers.findFirst({
        where: eq(stickers.id, stickerId),
        columns: {
          status: true
        }
      });

      if (!result) {
        throw new Error(`Sticker ${stickerId} not found`);
      }

      return result.status;
    } catch (err) {
      console.error(`Failed to get sticker ${stickerId} status:`, err);
      throw err;
    }
  }
}
