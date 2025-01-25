import 'dotenv/config';
import { db } from ".";
import { sql } from "drizzle-orm";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Verify required environment variables
const requiredEnvVars = [
  'DATABASE_HOST',
  'DATABASE_PORT',
  'DATABASE_NAME',
  'DATABASE_USER',
  'DATABASE_PASSWORD'
];

const missingEnvVars = requiredEnvVars.filter(varName => !process.env[varName]);
if (missingEnvVars.length > 0) {
  console.error('Missing required environment variables:', missingEnvVars.join(', '));
  console.error('Please check your .env file');
  process.exit(1);
}

async function migrate() {
  try {
    // Read the migration file
    const migrationFile = process.argv[2] || "0005_migrate_to_supabase.sql";
    const migrationPath = join(__dirname, "..", "migrations", migrationFile);
    
    console.log(`Running migration: ${migrationFile}`);
    
    const migrationContent = readFileSync(migrationPath, "utf-8");
    
    // For DO blocks, execute as a single statement
    const statements = [migrationContent.trim()];
    
    console.log(`Found ${statements.length} statements to execute`);
    
    // Execute each statement
    for (const statement of statements) {
      await db.execute(sql.raw(statement));
      console.log("Executed:", statement.split("\n")[0]); // Log first line of each statement
    }
    
    console.log("Migration completed successfully");
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

migrate().catch(error => {
  console.error("Migration failed:", error);
  process.exit(1);
});
