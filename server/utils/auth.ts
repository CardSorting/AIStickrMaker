import { db } from "@db";
import { users } from "@db/schema";
import { eq } from "drizzle-orm";

export async function getUserUUID(supabaseId: string): Promise<string> {
  try {
    console.log(`Getting UUID for Supabase ID: ${supabaseId}`);
    
    const user = await db.query.users.findFirst({
      where: eq(users.supabaseId, supabaseId),
      columns: {
        id: true,
        supabaseId: true
      }
    });
    
    if (!user) {
      console.error(`No user found for Supabase ID: ${supabaseId}`);
      throw new Error('User not found');
    }
    
    console.log(`Found user:`, user);
    return user.id;
  } catch (error) {
    console.error('Error in getUserUUID:', error);
    throw error;
  }
}

export async function createUserIfNotExists(supabaseId: string, email: string, username?: string): Promise<string> {
  try {
    // Check if user exists
    const existingUser = await db.query.users.findFirst({
      where: eq(users.supabaseId, supabaseId),
      columns: {
        id: true
      }
    });

    if (existingUser) {
      return existingUser.id;
    }

    // Create new user
    const [newUser] = await db.insert(users)
      .values({
        supabaseId,
        email,
        username: username || email.split('@')[0],
        isActive: true
      })
      .returning({ id: users.id });

    return newUser.id;
  } catch (error) {
    console.error('Error in createUserIfNotExists:', error);
    throw error;
  }
}
