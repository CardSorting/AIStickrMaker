import { S3Client } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { Readable } from "stream";

// Initialize S3 client with B2 credentials
const s3Client = new S3Client({
  endpoint: `https://${process.env.B2_ENDPOINT}`,
  region: "us-east-005",
  credentials: {
    accessKeyId: process.env.B2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.B2_SECRET_ACCESS_KEY!,
  },
  forcePathStyle: true, // Required for B2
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

    // Upload to B2 with minimal headers
    const upload = new Upload({
      client: s3Client,
      params: {
        Bucket: process.env.B2_BUCKET_NAME!,
        Key: filename,
        Body: stream,
        ContentType: 'image/png'
      },
    });

    await upload.done();

    // Return the public URL
    return `https://${process.env.B2_BUCKET_NAME}.${process.env.B2_ENDPOINT}/${filename}`;
  } catch (error) {
    console.error('Error uploading to B2:', error);
    throw new Error('Failed to upload image to storage');
  }
}