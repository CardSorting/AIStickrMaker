import { Job } from "bull";
import { db } from "@db";
import { stickers } from "@db/schema";
import { eq } from "drizzle-orm";
import { IQueueEventHandler, JobData, ProcessResult } from "../interfaces/IQueueService";
import { IStateManager } from "../interfaces/IQueueService";

export class QueueEventHandler implements IQueueEventHandler {
  constructor(private stateManager: IStateManager) {}

  async onCompleted(job: Job<JobData>, result: ProcessResult): Promise<void> {
    const { stickerId } = job.data;

    try {
      if (result.success) {
        // Update sticker in database with completed status and image data
        await db.update(stickers)
          .set({
            status: 'completed',
            contentType: 'image/png',
          })
          .where(eq(stickers.id, stickerId));

        await this.stateManager.updateStatus(stickerId, 'completed');
        console.log(`Job ${job.id} completed successfully for sticker ${stickerId}`);
      } else {
        // If the job completed but wasn't successful, mark as failed
        await this.stateManager.updateStatus(stickerId, 'failed', result.error);
        console.error(`Job ${job.id} completed with errors for sticker ${stickerId}: ${result.error}`);
      }
    } catch (error) {
      console.error(`Error handling job completion for sticker ${stickerId}:`, error);
      await this.stateManager.updateStatus(stickerId, 'failed', 'Error updating completion status');
    }
  }

  async onFailed(job: Job<JobData>, error: Error): Promise<void> {
    const { stickerId } = job.data;

    try {
      // Only mark as failed if we've exhausted all retry attempts
      if (job.attemptsMade >= (job.opts.attempts || 1)) {
        await this.stateManager.updateStatus(stickerId, 'failed', error.message);
        console.error(`Job ${job.id} failed permanently for sticker ${stickerId}: ${error.message}`);
      } else {
        // If we still have retries left, mark as retrying
        await this.stateManager.updateStatus(stickerId, 'retrying', `Attempt ${job.attemptsMade} failed: ${error.message}`);
        console.log(`Job ${job.id} will retry for sticker ${stickerId} (attempt ${job.attemptsMade})`);
      }
    } catch (err) {
      console.error(`Error handling job failure for sticker ${stickerId}:`, err);
    }
  }

  async onProgress(job: Job<JobData>, progress: number): Promise<void> {
    const { stickerId } = job.data;

    try {
      // Only update the database status if we're at certain progress milestones
      if (progress === 25) {
        await this.stateManager.updateStatus(stickerId, 'generating');
      } else if (progress === 50) {
        await this.stateManager.updateStatus(stickerId, 'downloading');
      } else if (progress === 75) {
        await this.stateManager.updateStatus(stickerId, 'uploading');
      } else if (progress === 90) {
        await this.stateManager.updateStatus(stickerId, 'finalizing');
      }

      console.log(`Job ${job.id} progress update for sticker ${stickerId}: ${progress}%`);
    } catch (err) {
      console.error(`Error handling job progress for sticker ${stickerId}:`, err);
    }
  }
}
