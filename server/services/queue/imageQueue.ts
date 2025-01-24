import { BullQueueService } from "./implementations/BullQueueService";
import { DbStateManager } from "./implementations/DbStateManager";
import { ImageJobProcessor } from "./implementations/ImageJobProcessor";
import { QueueEventHandler } from "./implementations/QueueEventHandler";
import { JobData } from "./interfaces/IQueueService";

// Initialize dependencies
const stateManager = new DbStateManager();
const jobProcessor = new ImageJobProcessor();
const eventHandler = new QueueEventHandler(stateManager);

// Initialize the queue service with Redis connection
const queueService = new BullQueueService(
  'redis://default:nzDuiZXrnmZBgqBfnUSspflmdkSqeieL@monorail.proxy.rlwy.net:56706',
  jobProcessor,
  eventHandler
);

// Export functions to interact with the queue
export async function queueImageGeneration(prompt: string, userId: string, stickerId: string) {
  const jobData: JobData = {
    prompt,
    userId,
    stickerId
  };

  // Add job to queue and return job ID
  return await queueService.addJob(jobData);
}

// Export function to get job status
export async function getJobStatus(jobId: string) {
  try {
    return await queueService.getJobStatus(jobId);
  } catch (error) {
    if (error instanceof Error && error.message === "Job not found") {
      return 'not_found';
    }
    throw error;
  }
}

// Export the queue service for direct access if needed
export { queueService };
