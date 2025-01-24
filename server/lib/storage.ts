import { S3Client } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { Readable } from "stream";

// Initialize S3 client with B2 credentials and minimal configuration
console.log("B2_BUCKET_NAME:", process.env.B2_BUCKET_NAME);
console.log("B2_ENDPOINT:", process.env.B2_ENDPOINT);

const s3Client = new S3Client({
  endpoint: `https://${process.env.B2_ENDPOINT}`,
  region: "us-east-005",
  credentials: {
    accessKeyId: process.env.B2_APPLICATION_KEY_ID!,
    secretAccessKey: process.env.B2_APPLICATION_KEY!,
  },
  forcePathStyle: true,
  // Disable features that B2 doesn't support
  useAccelerateEndpoint: false,
});

export async function uploadImageToB2(imageUrl: string): Promise<string> {
  try {
    // Download the image from the URL
    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(`Failed to download image: ${response.statusText}`);
    }

    const buffer = await response.arrayBuffer();
    const stream = Readable.from(Buffer.from(buffer));

    // Generate a unique filename
    const filename = `sticker-${Date.now()}.png`;

    // Create upload with minimal configuration
    const upload = new Upload({
      client: s3Client,
      params: {
        Bucket: process.env.B2_BUCKET_NAME!,
        Key: filename,
        Body: stream,
        ContentType: 'image/png',
      },
      queueSize: 1, // Reduce complexity by uploading one part at a time
      partSize: 5 * 1024 * 1024, // 5MB part size
    });

    await upload.done();

    // Return the public URL
    return `https://${process.env.B2_BUCKET_NAME}.${process.env.B2_ENDPOINT}/${filename}`;
  } catch (error) {
    console.error('Error uploading to B2:', error);
    throw new Error('Failed to upload image to storage');
  }
}

export async function uploadImage(buffer: Buffer, userId: string): Promise<string> {
  try {
    const stream = Readable.from(buffer);
    
    // Generate a unique filename with userId
    const filename = `sticker-${userId}-${Date.now()}.png`;

    // Create upload with minimal configuration
    const upload = new Upload({
      client: s3Client,
      params: {
        Bucket: process.env.B2_BUCKET_NAME!,
        Key: filename,
        Body: stream,
        ContentType: 'image/png',
      },
      queueSize: 1,
      partSize: 5 * 1024 * 1024,
    });

    await upload.done();

    // Return the public URL
    return `https://${process.env.B2_BUCKET_NAME}.${process.env.B2_ENDPOINT}/${filename}`;
  } catch (error) {
    console.error('Error uploading to B2:', error);
    throw new Error('Failed to upload image to storage');
  }
}
