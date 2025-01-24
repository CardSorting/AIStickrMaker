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
    const migrationContent = readFileSync(
      join(__dirname, "..", "migrations", "0002_tough_namorita.sql"),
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
