import { Job } from "bull";
import { openai } from "../../../lib/openai";
import { uploadImage } from "../../../lib/storage";
import { IJobProcessor, JobData, ProcessResult } from "../interfaces/IQueueService";
import { APIError } from "openai";
import axios from "axios";

const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

// Helper to add delay between retries
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export class ImageJobProcessor implements IJobProcessor {
  private async generateImage(prompt: string, attempt = 1): Promise<string> {
    try {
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
      return imageUrl;
    } catch (error) {
      // Handle rate limits and temporary failures
      if (
        error instanceof APIError && 
        'status' in error && 
        error.status === 429 && 
        attempt < MAX_RETRIES
      ) {
        console.log(`Rate limited, attempt ${attempt}. Retrying after delay...`);
        await delay(RETRY_DELAY * attempt);
        return this.generateImage(prompt, attempt + 1);
      }
      
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Unknown error during image generation');
    }
  }

  private async downloadImage(url: string, attempt = 1): Promise<Buffer> {
    try {
      const response = await axios.get(url, { responseType: 'arraybuffer' });
      return Buffer.from(response.data);
    } catch (error) {
      if (
        axios.isAxiosError(error) && 
        error.response?.status === 429 && 
        attempt < MAX_RETRIES
      ) {
        console.log(`Download rate limited, attempt ${attempt}. Retrying after delay...`);
        await delay(RETRY_DELAY * attempt);
        return this.downloadImage(url, attempt + 1);
      }
      
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Unknown error during image download');
    }
  }

  async process(job: Job<JobData>): Promise<ProcessResult> {
    const { prompt, userId, stickerId } = job.data;

    try {
      try {
        // Update progress to indicate starting image generation
        await job.progress(25);
        console.log(`Starting image generation for sticker ${stickerId}`);

        // Generate image with retry logic
        const imageUrl = await this.generateImage(prompt);

        // Update progress after successful generation
        await job.progress(50);
        console.log(`Image URL received from OpenAI for sticker ${stickerId}`);

        // Download image with retry logic
        const imageBuffer = await this.downloadImage(imageUrl);

        // Update progress after download
        await job.progress(75);
        console.log(`Image downloaded for sticker ${stickerId}`);

        try {
          // Upload to storage with retry mechanism
          await uploadImage(imageBuffer, userId, stickerId);

          // Update progress after upload
          await job.progress(90);
          console.log(`Image uploaded to storage for sticker ${stickerId}`);

          return {
            success: true,
            imageUrl: 'stored_in_database'
          };
        } catch (storageError) {
          console.error(`Storage error for sticker ${stickerId}:`, storageError);
          throw new Error(`Failed to upload image: ${storageError instanceof Error ? storageError.message : 'Unknown storage error'}`);
        }
      } catch (openaiError) {
        console.error(`OpenAI error for sticker ${stickerId}:`, openaiError);
        throw new Error(`Failed to generate image: ${openaiError instanceof Error ? openaiError.message : 'Unknown AI error'}`);
      }
    } catch (error) {
      console.error(`Image generation failed for sticker ${stickerId}:`, error);
      
      // Categorize errors for better error reporting
      let errorMessage: string;
      
      if (error instanceof APIError) {
        errorMessage = `AI Service Error: ${error.message}`;
      } else if (axios.isAxiosError(error)) {
        errorMessage = `Network Error: ${error.response?.data?.message || error.message}`;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else {
        errorMessage = 'Unknown error occurred';
      }

      return {
        success: false,
        error: errorMessage
      };
    }
  }
}
