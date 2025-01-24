import Queue from "bull";
import { IQueueService, JobData, JobStatus, IJobProcessor, IQueueEventHandler } from "../interfaces/IQueueService";

interface CachedJobStatus {
  status: JobStatus;
  timestamp: number;
}

const CACHE_RETENTION_PERIOD = 30 * 1000; // 30 seconds
const COMPLETED_JOB_RETENTION = 60; // Keep completed jobs for 60 seconds

export class BullQueueService implements IQueueService {
  private queue: Queue.Queue<JobData>;
  private statusCache = new Map<string, CachedJobStatus>();

  constructor(
    redisUrl: string,
    private jobProcessor: IJobProcessor,
    private eventHandler: IQueueEventHandler
  ) {
    // Clean up old cache entries periodically
    setInterval(() => this.cleanupCache(), CACHE_RETENTION_PERIOD);
    this.queue = new Queue<JobData>("image-generation", redisUrl, {
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 1000,
        },
        removeOnComplete: COMPLETED_JOB_RETENTION, // Keep completed jobs for 60 seconds
        removeOnFail: false, // Keep failed jobs for manual inspection
      },
    });

    // Set up job processing
    this.queue.process(async (job) => {
      return this.jobProcessor.process(job);
    });

    // Set up event handlers
    this.queue.on("completed", async (job, result) => {
      const status: JobStatus = {
        id: job.id.toString(),
        state: 'completed',
        progress: 100,
      };
      this.cacheJobStatus(job.id.toString(), status);
      await this.eventHandler.onCompleted(job, result);
    });

    this.queue.on("failed", async (job, error) => {
      const status: JobStatus = {
        id: job.id.toString(),
        state: 'failed',
        progress: 0,
        failedReason: error.message,
      };
      this.cacheJobStatus(job.id.toString(), status);
      await this.eventHandler.onFailed(job, error);
    });

    this.queue.on("progress", async (job, progress) => {
      const status: JobStatus = {
        id: job.id.toString(),
        state: 'active',
        progress,
      };
      this.cacheJobStatus(job.id.toString(), status);
      await this.eventHandler.onProgress(job, progress);
    });

    // Error handling for the queue itself
    this.queue.on("error", (error) => {
      console.error("Queue error:", error);
    });

    // Graceful shutdown handling
    process.on("SIGTERM", async () => {
      await this.queue.close();
    });
  }

  async addJob(data: JobData): Promise<string> {
    const job = await this.queue.add(data);
    return job.id.toString();
  }

  private cacheJobStatus(jobId: string, status: JobStatus): void {
    this.statusCache.set(jobId, {
      status,
      timestamp: Date.now(),
    });
  }

  private cleanupCache(): void {
    const now = Date.now();
    for (const [jobId, cached] of this.statusCache.entries()) {
      if (now - cached.timestamp > CACHE_RETENTION_PERIOD) {
        this.statusCache.delete(jobId);
      }
    }
  }

  async getJobStatus(jobId: string): Promise<JobStatus> {
    // Check cache first
    const cached = this.statusCache.get(jobId);
    if (cached) {
      return cached.status;
    }

    // If not in cache, try to get from queue
    const job = await this.queue.getJob(jobId);
    if (!job) {
      throw new Error("Job not found");
    }

    const [state, progress] = await Promise.all([
      job.getState(),
      job.progress(),
    ]);

    const status: JobStatus = {
      id: job.id.toString(),
      state,
      progress,
      failedReason: job.failedReason,
    };

    // Cache the status
    this.cacheJobStatus(jobId, status);

    return status;
  }

  async removeJob(jobId: string): Promise<void> {
    const job = await this.queue.getJob(jobId);
    if (job) {
      await job.remove();
    }
  }
}
