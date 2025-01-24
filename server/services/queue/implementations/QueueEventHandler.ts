import { Job } from "bull";
import { db } from "@db";
import { stickers } from "@db/schema";
import { eq } from "drizzle-orm";
import { IQueueEventHandler, JobData, ProcessResult } from "../interfaces/IQueueService";
import { IStateManager } from "../interfaces/IQueueService";

interface JobMetrics {
  startTime: number;
  endTime?: number;
  attempts: number;
  duration?: number;
}

const JOB_RETENTION_PERIOD = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
const metrics = new Map<string, JobMetrics>();

export class QueueEventHandler implements IQueueEventHandler {
  constructor(private stateManager: IStateManager) {
    // Clean up old jobs periodically
    setInterval(() => this.cleanupOldJobs(), JOB_RETENTION_PERIOD);
  }

  private async cleanupOldJobs(): Promise<void> {
    const cutoffTime = Date.now() - JOB_RETENTION_PERIOD;
    
    try {
      // Clean up metrics for old jobs
      for (const [jobId, jobMetrics] of metrics.entries()) {
        if (jobMetrics.endTime && jobMetrics.endTime < cutoffTime) {
          metrics.delete(jobId);
        }
      }
      
      console.log('Cleaned up old job metrics');
    } catch (error) {
      console.error('Error cleaning up old jobs:', error);
    }
  }

  private startJobMetrics(jobId: string): void {
    metrics.set(jobId, {
      startTime: Date.now(),
      attempts: 1
    });
  }

  private updateJobMetrics(jobId: string, status: 'completed' | 'failed'): void {
    const jobMetrics = metrics.get(jobId);
    if (jobMetrics) {
      jobMetrics.endTime = Date.now();
      jobMetrics.duration = jobMetrics.endTime - jobMetrics.startTime;
      
      // Log performance metrics
      console.log(`Job ${jobId} ${status}:`, {
        duration: `${jobMetrics.duration}ms`,
        attempts: jobMetrics.attempts,
        startTime: new Date(jobMetrics.startTime).toISOString(),
        endTime: new Date(jobMetrics.endTime).toISOString()
      });
    }
  }

  async onCompleted(job: Job<JobData>, result: ProcessResult): Promise<void> {
    const { stickerId } = job.data;
    const startTime = Date.now();

    try {
      if (result.success) {
        // Update sticker in database with completed status and image data
        await db.update(stickers)
          .set({
            status: 'completed',
            contentType: 'image/png',
            updatedAt: new Date(),
            completedAt: new Date(),
            progress: 100
          })
          .where(eq(stickers.id, stickerId));

        await this.stateManager.updateStatus(stickerId, 'completed');
        console.log(`Job ${job.id} completed successfully for sticker ${stickerId}`, {
          processingTime: Date.now() - startTime,
          attempts: job.attemptsMade
        });
      } else {
        // If the job completed but wasn't successful, mark as failed
        await db.update(stickers)
          .set({
            status: 'failed',
            error: result.error,
            updatedAt: new Date(),
            completedAt: new Date(),
            progress: 0
          })
          .where(eq(stickers.id, stickerId));

        await this.stateManager.updateStatus(stickerId, 'failed', result.error);
        console.error(`Job ${job.id} completed with errors for sticker ${stickerId}:`, {
          error: result.error,
          processingTime: Date.now() - startTime,
          attempts: job.attemptsMade
        });
      }

      // Update metrics
      this.updateJobMetrics(job.id.toString(), 'completed');
    } catch (error) {
      console.error(`Error handling job completion for sticker ${stickerId}:`, {
        error,
        processingTime: Date.now() - startTime,
        attempts: job.attemptsMade
      });
      await this.stateManager.updateStatus(stickerId, 'failed', 'Error updating completion status');
    }
  }

  async onFailed(job: Job<JobData>, error: Error): Promise<void> {
    const { stickerId } = job.data;
    const startTime = Date.now();

    try {
      // Update metrics for retry attempts
      const jobMetrics = metrics.get(job.id.toString());
      if (jobMetrics) {
        jobMetrics.attempts = job.attemptsMade;
      }

      // Only mark as failed if we've exhausted all retry attempts
      if (job.attemptsMade >= (job.opts.attempts || 1)) {
        await db.update(stickers)
          .set({
            status: 'failed',
            error: error.message,
            updatedAt: new Date(),
            completedAt: new Date(),
            progress: 0
          })
          .where(eq(stickers.id, stickerId));

        await this.stateManager.updateStatus(stickerId, 'failed', error.message);
        console.error(`Job ${job.id} failed permanently for sticker ${stickerId}:`, {
          error: error.message,
          attempts: job.attemptsMade,
          processingTime: Date.now() - startTime
        });
        
        // Update metrics for failed job
        this.updateJobMetrics(job.id.toString(), 'failed');
      } else {
        // If we still have retries left, mark as retrying
        await db.update(stickers)
          .set({
            status: 'retrying',
            error: `Attempt ${job.attemptsMade} failed: ${error.message}`,
            updatedAt: new Date(),
            progress: 0
          })
          .where(eq(stickers.id, stickerId));

        await this.stateManager.updateStatus(stickerId, 'retrying', `Attempt ${job.attemptsMade} failed: ${error.message}`);
        console.log(`Job ${job.id} will retry for sticker ${stickerId}:`, {
          attempt: job.attemptsMade,
          error: error.message,
          nextAttemptDelay: job.opts.backoff
        });
      }
    } catch (err) {
      console.error(`Error handling job failure for sticker ${stickerId}:`, {
        error: err,
        processingTime: Date.now() - startTime
      });
    }
  }

  async onProgress(job: Job<JobData>, progress: number): Promise<void> {
    const { stickerId } = job.data;
    const startTime = Date.now();

    try {
      // Initialize metrics for new jobs
      if (progress === 0 && !metrics.has(job.id.toString())) {
        this.startJobMetrics(job.id.toString());
      }

      // Map progress to detailed status
      let status: string;
      let description: string;
      
      if (progress === 25) {
        status = 'generating';
        description = 'Generating sticker with AI';
      } else if (progress === 50) {
        status = 'downloading';
        description = 'Processing generated image';
      } else if (progress === 75) {
        status = 'uploading';
        description = 'Saving sticker to storage';
      } else if (progress === 90) {
        status = 'finalizing';
        description = 'Completing sticker generation';
      } else {
        status = 'processing';
        description = `Processing (${progress}%)`;
      }

      // Update database with detailed status
      await db.update(stickers)
        .set({
          status,
          progress: progress,
          updatedAt: new Date()
        })
        .where(eq(stickers.id, stickerId));

      await this.stateManager.updateStatus(stickerId, status);

      // Log progress with timing information
      console.log(`Job ${job.id} progress update for sticker ${stickerId}:`, {
        progress: `${progress}%`,
        status,
        description,
        processingTime: Date.now() - startTime
      });
    } catch (err) {
      console.error(`Error handling job progress for sticker ${stickerId}:`, {
        error: err,
        progress,
        processingTime: Date.now() - startTime
      });
    }
  }
}
