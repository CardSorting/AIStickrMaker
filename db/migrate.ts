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
    // Get all migration files from the migrations directory
    const migrationsDir = join(__dirname, "..", "migrations");
    
    interface JournalEntry {
      idx: number;
      tag: string;
      version: string;
      when: number;
      breakpoints: boolean;
      snapshotId?: string;
    }

    interface Journal {
      version: string;
      dialect: string;
      entries: JournalEntry[];
    }

    const journalContent = readFileSync(join(migrationsDir, "meta", "_journal.json"), "utf-8");
    const journal = JSON.parse(journalContent) as Journal;
    const migrationFiles = journal.entries
      .sort((a, b) => a.idx - b.idx)
      .map(entry => `${entry.tag}.sql`);

    for (const migrationFile of migrationFiles) {
      console.log(`\nProcessing migration: ${migrationFile}`);
      
      // Read the migration file
      const migrationContent = readFileSync(
        join(__dirname, "..", "migrations", migrationFile),
        "utf-8"
      );
      
      // Split the migration into separate statements
      const statements = migrationContent
        .split("--> statement-breakpoint")
        .map(s => s.trim())
        .filter(s => s.length > 0);
      
      console.log(`Found ${statements.length} statements to execute`);
    
      // Execute each statement
      for (const statement of statements) {
        try {
          await db.execute(sql.raw(statement));
          console.log("Executed:", statement.split("\n")[0]); // Log first line of each statement
        } catch (error: any) {  // Type as any since we're checking for message property
          // If the error is about relations already existing, we can continue
          if (error?.message?.includes('already exists')) {
            console.log("Skipping: Relation already exists");
            continue;
          }
          throw error;
        }
      }
      
      console.log(`Migration ${migrationFile} completed successfully`);
    }
    
    console.log("\nAll migrations completed successfully");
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
