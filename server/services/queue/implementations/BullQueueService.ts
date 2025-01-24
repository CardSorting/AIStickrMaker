import Queue from "bull";
import { IQueueService, JobData, JobStatus, IJobProcessor, IQueueEventHandler } from "../interfaces/IQueueService";

export class BullQueueService implements IQueueService {
  private queue: Queue.Queue<JobData>;

  constructor(
    redisUrl: string,
    private jobProcessor: IJobProcessor,
    private eventHandler: IQueueEventHandler
  ) {
    this.queue = new Queue<JobData>("image-generation", redisUrl, {
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 1000,
        },
        removeOnComplete: true,
      },
    });

    // Set up job processing
    this.queue.process(async (job) => {
      return this.jobProcessor.process(job);
    });

    // Set up event handlers
    this.queue.on("completed", async (job, result) => {
      await this.eventHandler.onCompleted(job, result);
    });

    this.queue.on("failed", async (job, error) => {
      await this.eventHandler.onFailed(job, error);
    });

    this.queue.on("progress", async (job, progress) => {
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

  async getJobStatus(jobId: string): Promise<JobStatus> {
    const job = await this.queue.getJob(jobId);
    
    if (!job) {
      throw new Error("Job not found");
    }

    const [state, progress] = await Promise.all([
      job.getState(),
      job.progress(),
    ]);

    return {
      id: job.id.toString(),
      state,
      progress,
      failedReason: job.failedReason,
    };
  }

  async removeJob(jobId: string): Promise<void> {
    const job = await this.queue.getJob(jobId);
    if (job) {
      await job.remove();
    }
  }
}
