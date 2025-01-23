import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "@db/schema";

if (!process.env.DATABASE_HOST || 
    !process.env.DATABASE_PORT || 
    !process.env.DATABASE_NAME || 
    !process.env.DATABASE_USER || 
    !process.env.DATABASE_PASSWORD) {
  throw new Error('Database configuration environment variables are required');
}

const pool = new Pool({
  host: process.env.DATABASE_HOST,
  port: parseInt(process.env.DATABASE_PORT),
  database: process.env.DATABASE_NAME,
  user: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  ssl: true
});

export const db = drizzle(pool, { schema });
