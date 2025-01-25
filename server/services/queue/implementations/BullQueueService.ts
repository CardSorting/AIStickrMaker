import Queue, { Job } from "bull";
import { IQueueService, JobData, JobStatus, IJobProcessor, IQueueEventHandler } from "../interfaces/IQueueService.js";
import IORedis from "ioredis";
import type { RedisOptions } from "ioredis";

interface CachedJobStatus {
  status: JobStatus;
  timestamp: number;
}

const CACHE_RETENTION_PERIOD = 30 * 1000; // 30 seconds
const COMPLETED_JOB_RETENTION = 60; // Keep completed jobs for 60 seconds
const MAX_RECONNECT_ATTEMPTS = 10;
const INITIAL_BACKOFF = 1000; // 1 second
const MAX_BACKOFF = 30000; // 30 seconds

// Circuit breaker states
const CIRCUIT_STATES = {
  CLOSED: 'CLOSED',
  OPEN: 'OPEN',
  HALF_OPEN: 'HALF_OPEN'
} as const;

type CircuitState = typeof CIRCUIT_STATES[keyof typeof CIRCUIT_STATES];

interface CircuitBreaker {
  state: CircuitState;
  failureCount: number;
  lastFailureTime: number;
  halfOpenTime: number;
}

export class BullQueueService implements IQueueService {
  private queue: Queue.Queue<JobData>;
  private statusCache = new Map<string, CachedJobStatus>();
  private circuitBreaker: CircuitBreaker = {
    state: CIRCUIT_STATES.CLOSED,
    failureCount: 0,
    lastFailureTime: 0,
    halfOpenTime: 0
  };
  private reconnectAttempts = 0;

  constructor(
    redisUrl: string,
    private jobProcessor: IJobProcessor,
    private eventHandler: IQueueEventHandler
  ) {
    // Clean up old cache entries periodically
    setInterval(() => this.cleanupCache(), CACHE_RETENTION_PERIOD);

    // Configure Redis client with enhanced resilience
    const redisOptions: RedisOptions = {
      retryStrategy: (times: number) => {
        if (times > MAX_RECONNECT_ATTEMPTS) {
          this.handleCircuitBreaker('failure');
          return null; // Stop retrying
        }
        const delay = Math.min(INITIAL_BACKOFF * Math.pow(2, times - 1), MAX_BACKOFF);
        console.log(`Redis reconnection attempt ${times}, delay: ${delay}ms`);
        return delay;
      },
      reconnectOnError: (err: Error) => {
        console.error('Redis reconnect error:', err);
        return true; // Always try to reconnect
      },
      // Socket level configurations
      connectTimeout: 10000,
      keepAlive: 30000,
      enableOfflineQueue: true,
    };

    this.queue = new Queue<JobData>("image-generation", redisUrl, {
      redis: redisOptions,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 1000,
        },
        removeOnComplete: COMPLETED_JOB_RETENTION,
        removeOnFail: false,
      },
    });

    // Set up connection monitoring
    const redisClient = this.queue.client;
    redisClient.on('connect', () => {
      console.log('Redis client connecting...');
    });

    redisClient.on('ready', () => {
      console.log('Redis client connected and ready');
      this.handleCircuitBreaker('success');
      this.reconnectAttempts = 0;
    });

    redisClient.on('error', (error: Error) => {
      console.error('Redis client error:', error);
      this.reconnectAttempts++;
      if (this.reconnectAttempts > MAX_RECONNECT_ATTEMPTS) {
        this.handleCircuitBreaker('failure');
      }
    });

    redisClient.on('close', () => {
      console.log('Redis connection closed');
    });

    redisClient.on('reconnecting', (delay: number) => {
      console.log(`Redis client reconnecting in ${delay}ms...`);
    });

    // Set up job processing with circuit breaker
    this.queue.process(async (job: Job<JobData>) => {
      if (this.circuitBreaker.state === CIRCUIT_STATES.OPEN) {
        throw new Error('Circuit breaker is open - Redis connection is unstable');
      }
      return this.jobProcessor.process(job);
    });

    // Set up event handlers with enhanced error tracking
    this.queue.on("completed", async (job: Job<JobData>, result) => {
      const status: JobStatus = {
        id: job.id.toString(),
        state: 'completed',
        progress: 100,
      };
      this.cacheJobStatus(job.id.toString(), status);
      await this.eventHandler.onCompleted(job, result);
    });

    this.queue.on("failed", async (job: Job<JobData>, error: Error) => {
      const status: JobStatus = {
        id: job.id.toString(),
        state: 'failed',
        progress: 0,
        failedReason: error.message,
      };
      this.cacheJobStatus(job.id.toString(), status);

      // Track Redis-specific errors
      if (error.name === 'IORedisError' || error.message.includes('ECONNRESET')) {
        this.handleCircuitBreaker('failure');
      }

      await this.eventHandler.onFailed(job, error);
    });

    this.queue.on("progress", async (job: Job<JobData>, progress) => {
      const status: JobStatus = {
        id: job.id.toString(),
        state: 'active',
        progress,
      };
      this.cacheJobStatus(job.id.toString(), status);
      await this.eventHandler.onProgress(job, progress);
    });

    // Enhanced error handling for the queue
    this.queue.on("error", (error: Error) => {
      console.error("Queue error:", error);
      if (error.message.includes('ECONNRESET') || error.message.includes('Redis connection lost')) {
        this.handleCircuitBreaker('failure');
      }
    });

    // Graceful shutdown handling with cleanup
    process.on("SIGTERM", async () => {
      console.log('Gracefully shutting down queue...');
      try {
        await this.queue.pause(true);
        await this.queue.close();
        console.log('Queue shut down successfully');
      } catch (error: unknown) {
        console.error('Error during queue shutdown:', error);
      }
    });
  }

  private handleCircuitBreaker(event: 'success' | 'failure'): void {
    const now = Date.now();

    if (event === 'failure') {
      this.circuitBreaker.failureCount++;
      this.circuitBreaker.lastFailureTime = now;

      if (this.circuitBreaker.failureCount >= 5 && this.circuitBreaker.state === CIRCUIT_STATES.CLOSED) {
        console.log('Circuit breaker opening due to multiple failures');
        this.circuitBreaker.state = CIRCUIT_STATES.OPEN;
        this.circuitBreaker.halfOpenTime = now + 30000; // Try half-open after 30 seconds
      }
    } else if (event === 'success') {
      if (this.circuitBreaker.state === CIRCUIT_STATES.HALF_OPEN) {
        console.log('Circuit breaker closing after successful operation');
        this.circuitBreaker.state = CIRCUIT_STATES.CLOSED;
        this.circuitBreaker.failureCount = 0;
      }
    }

    // Check if we should move to half-open state
    if (this.circuitBreaker.state === CIRCUIT_STATES.OPEN &&
        now >= this.circuitBreaker.halfOpenTime) {
      console.log('Circuit breaker moving to half-open state');
      this.circuitBreaker.state = CIRCUIT_STATES.HALF_OPEN;
    }
  }

  async addJob(data: JobData): Promise<string> {
    if (this.circuitBreaker.state === CIRCUIT_STATES.OPEN) {
      throw new Error('Service temporarily unavailable due to connection issues');
    }

    try {
      const job = await this.queue.add(data);
      if (this.circuitBreaker.state === CIRCUIT_STATES.HALF_OPEN) {
        this.handleCircuitBreaker('success');
      }
      return job.id.toString();
    } catch (error: unknown) {
      if (error instanceof Error &&
          (error.message.includes('ECONNRESET') || error.message.includes('Redis connection lost'))) {
        this.handleCircuitBreaker('failure');
      }
      throw error;
    }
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
