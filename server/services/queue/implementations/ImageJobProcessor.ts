import { Job } from "bull";
import { openai } from "../../../lib/openai";
import { uploadImage } from "../../../lib/storage";
import { IJobProcessor, JobData, ProcessResult } from "../interfaces/IQueueService";

export class ImageJobProcessor implements IJobProcessor {
  async process(job: Job<JobData>): Promise<ProcessResult> {
    const { prompt, userId, stickerId } = job.data;

    try {
      // Update progress to indicate starting image generation
      await job.progress(25);
      console.log(`Starting image generation for sticker ${stickerId}`);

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

      // Update progress after successful generation
      await job.progress(50);
      console.log(`Image URL received from OpenAI for sticker ${stickerId}`);

      // Download and convert image
      const imageResponse = await fetch(imageUrl);
      const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());

      // Update progress after download
      await job.progress(75);
      console.log(`Image downloaded for sticker ${stickerId}`);

      // Upload to storage
      await uploadImage(imageBuffer, userId, stickerId);

      // Update progress after upload
      await job.progress(90);
      console.log(`Image uploaded to storage for sticker ${stickerId}`);

      return {
        success: true,
        imageUrl: 'stored_in_database'
      };
    } catch (error) {
      console.error(`Image generation failed for sticker ${stickerId}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
}
