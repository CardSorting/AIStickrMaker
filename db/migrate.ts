import { db } from ".";
import { sql } from "drizzle-orm";
import { readFileSync } from "fs";
import { join } from "path";

async function migrate() {
  try {
    // Read the SQL file
    const sqlContent = readFileSync(join(__dirname, "..", "init.sql"), "utf-8");
    
    // Execute the SQL
    await db.execute(sql.raw(sqlContent));
    
    console.log("Migration completed successfully");
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

migrate();
