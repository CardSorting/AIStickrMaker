import { Job } from 'bull';

export interface JobData {
  prompt: string;
  userId: string;
  stickerId: string;
}

export interface JobStatus {
  id: string;
  state: string;
  progress: number;
  failedReason?: string;
}

export interface IQueueService {
  addJob(data: JobData): Promise<string>;
  getJobStatus(jobId: string): Promise<JobStatus>;
  removeJob(jobId: string): Promise<void>;
}

export interface IJobProcessor {
  process(job: Job<JobData>): Promise<ProcessResult>;
}

export interface ProcessResult {
  success: boolean;
  imageUrl?: string;
  error?: string;
}

export interface IStateManager {
  updateStatus(stickerId: string, status: string, error?: string): Promise<void>;
  getStatus(stickerId: string): Promise<string>;
}

export interface IQueueEventHandler {
  onCompleted(job: Job<JobData>, result: ProcessResult): Promise<void>;
  onFailed(job: Job<JobData>, error: Error): Promise<void>;
  onProgress(job: Job<JobData>, progress: number): Promise<void>;
}
