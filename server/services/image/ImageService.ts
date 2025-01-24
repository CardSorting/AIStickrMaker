import { db } from "@db";
import { stickers } from "@db/schema";
import { eq } from "drizzle-orm";
import sharp from "sharp";
import { createHash } from "crypto";

export interface ImageResponse {
  imageData: Buffer;
  contentType: string;
  etag: string;
  lastModified: Date;
}

export class ImageService {
  private static instance: ImageService;

  private constructor() {}

  public static getInstance(): ImageService {
    if (!this.instance) {
      this.instance = new ImageService();
    }
    return this.instance;
  }

  private generateETag(buffer: Buffer): string {
    return createHash('md5').update(buffer).digest('hex');
  }

  private async getBaseImage(stickerId: string): Promise<ImageResponse | null> {
    const sticker = await db.query.stickers.findFirst({
      where: eq(stickers.id, stickerId),
      columns: {
        imageData: true,
        contentType: true,
        status: true,
        updatedAt: true,
      }
    });

    if (!sticker || sticker.status !== 'completed' || !sticker.imageData) {
      return null;
    }

    return {
      imageData: sticker.imageData,
      contentType: sticker.contentType!,
      etag: this.generateETag(sticker.imageData),
      lastModified: sticker.updatedAt || new Date(),
    };
  }

  public async getImage(stickerId: string): Promise<ImageResponse | null> {
    return this.getBaseImage(stickerId);
  }

  public async getThumbnail(stickerId: string): Promise<ImageResponse | null> {
    const baseImage = await this.getBaseImage(stickerId);
    if (!baseImage) return null;

    const resized = await sharp(baseImage.imageData)
      .resize(150, 150, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      })
      .toBuffer();

    return {
      imageData: resized,
      contentType: 'image/webp', // Convert to WebP for better compression
      etag: this.generateETag(resized),
      lastModified: baseImage.lastModified,
    };
  }

  public async getPreview(stickerId: string): Promise<ImageResponse | null> {
    const baseImage = await this.getBaseImage(stickerId);
    if (!baseImage) return null;

    const preview = await sharp(baseImage.imageData)
      .resize(300, 300, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      })
      .webp({ quality: 80 })
      .toBuffer();

    return {
      imageData: preview,
      contentType: 'image/webp',
      etag: this.generateETag(preview),
      lastModified: baseImage.lastModified,
    };
  }
}
