import { db } from "@db";
import { users } from "@db/schema";
import { eq } from "drizzle-orm";

export async function getUserUUID(clerkId: string): Promise<string> {
  try {
    console.log(`Getting UUID for Clerk ID: ${clerkId}`);
    
    const user = await db.query.users.findFirst({
      where: eq(users.clerkId, clerkId),
      columns: {
        id: true,
        clerkId: true
      }
    });
    
    if (!user) {
      console.error(`No user found for Clerk ID: ${clerkId}`);
      throw new Error('User not found');
    }
    
    console.log(`Found user:`, user);
    return user.id;
  } catch (error) {
    console.error('Error in getUserUUID:', error);
    throw error;
  }
}
