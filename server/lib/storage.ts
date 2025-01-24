import { db } from '@db';
import { stickers } from '@db/schema';
import { eq } from 'drizzle-orm';

export async function uploadImage(buffer: Buffer, userId: string, stickerId: string): Promise<void> {
  try {
    // Store the image data in the stickers table
    await db.update(stickers)
      .set({
        imageData: buffer,
        contentType: 'image/png',
        status: 'completed'
      })
      .where(eq(stickers.id, stickerId));

  } catch (error) {
    console.error('Error storing image in database:', error);
    throw new Error('Failed to store image in database');
  }
}
