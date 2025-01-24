import { defineConfig } from "drizzle-kit";
import 'dotenv/config';

if (!process.env.DATABASE_HOST || 
    !process.env.DATABASE_PORT || 
    !process.env.DATABASE_NAME || 
    !process.env.DATABASE_USER || 
    !process.env.DATABASE_PASSWORD) {
  throw new Error("Missing required database environment variables");
}

export default defineConfig({
  out: "./migrations",
  schema: "./db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    host: process.env.DATABASE_HOST,
    port: parseInt(process.env.DATABASE_PORT),
    database: process.env.DATABASE_NAME,
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    ssl: {
      rejectUnauthorized: false
    }
  },
});
