import Queue from 'bull';
import { openai } from '../../lib/openai';
import { uploadImage } from '../../lib/storage';
import { db } from '@db';
import { stickers } from '@db/schema';
import { eq } from 'drizzle-orm';

interface ImageGenerationJob {
  prompt: string;
  userId: string;
  stickerId: string;
}

// Initialize the queue with the Redis connection
const imageQueue = new Queue<ImageGenerationJob>('image-generation', 'redis://default:nzDuiZXrnmZBgqBfnUSspflmdkSqeieL@monorail.proxy.rlwy.net:56706', {
  defaultJobOptions: {
    attempts: 3, // Retry failed jobs up to 3 times
    backoff: {
      type: 'exponential',
      delay: 1000 // Starting delay of 1 second
    },
    removeOnComplete: true // Remove successful jobs from the queue
  }
});

// Process jobs in the queue
imageQueue.process(async (job) => {
  const { prompt, userId, stickerId } = job.data;
  
  try {
    // Update sticker status to processing
    await db.update(stickers)
      .set({ status: 'processing' })
      .where(eq(stickers.id, stickerId));

    // Generate image using OpenAI
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: `Create a cute and friendly cartoon sticker illustration of: ${prompt}. The style should be simple, cheerful, and suitable for all ages. Use clean lines, bright colors, and ensure it's appropriate for printing as a sticker with a clear background.`,
      n: 1,
      size: "1024x1024",
      quality: "standard",
      style: "natural"
    });

    const imageUrl = response.data[0].url;
    if (!imageUrl) {
      throw new Error('No image URL received from OpenAI');
    }

    // Download and upload the image
    const imageResponse = await fetch(imageUrl);
    const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());
    
    // Upload to storage
    const uploadedUrl = await uploadImage(imageBuffer, userId);

    // Update sticker in database
    await db.update(stickers)
      .set({ 
        imageData: imageBuffer as any,
        contentType: 'image/png',
        status: 'completed'
      })
      .where(eq(stickers.id, stickerId));

    return { success: true, imageUrl: uploadedUrl };
  } catch (error) {
    // Update sticker status to failed
    await db.update(stickers)
      .set({ status: 'failed' })
      .where(eq(stickers.id, stickerId));

    console.error('Image generation job failed:', error);
    throw error; // Rethrow to trigger job retry
  }
});

// Handle failed jobs
imageQueue.on('failed', async (job, err) => {
  console.error(`Job ${job.id} failed with error: ${err.message}`);
  
  // Update sticker status to failed if all retries are exhausted
  if (job.attemptsMade >= job.opts.attempts!) {
    await db.update(stickers)
      .set({ status: 'failed' })
      .where(eq(stickers.id, job.data.stickerId));
  }
});

// Handle completed jobs
imageQueue.on('completed', (job, result) => {
  console.log(`Job ${job.id} completed successfully`);
});

// Export function to add jobs to the queue
export async function queueImageGeneration(prompt: string, userId: string, stickerId: string) {
  const job = await imageQueue.add({
    prompt,
    userId,
    stickerId
  });
  
  return job.id;
}

// Export function to get job status
export async function getJobStatus(jobId: string) {
  const job = await imageQueue.getJob(jobId);
  if (!job) {
    return 'not_found';
  }
  
  const state = await job.getState();
  const progress = await job.progress();
  const failedReason = job.failedReason;
  
  return {
    id: job.id,
    state,
    progress,
    failedReason,
  };
}

export { imageQueue };
