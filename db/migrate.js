import pg from 'pg';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { join, dirname } from 'path';
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config({ path: join(dirname(fileURLToPath(import.meta.url)), '..', '.env') });

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL environment variable is not set');
  process.exit(1);
}

const { Pool } = pg;

// Create a pool using the connection URL
// Parse the connection URL and ensure SSL is properly configured
const connectionString = process.env.DATABASE_URL;
const pool = new Pool({
  connectionString,
  ssl: {
    rejectUnauthorized: false,
    require: true
  }
});

// Log connection attempt
console.log('Attempting to connect to database...');

async function migrate() {
  try {
    // Read the SQL file
    const sqlContent = readFileSync(join(__dirname, '..', 'init.sql'), 'utf-8');
    
    // Execute the SQL
    await pool.query(sqlContent);
    
    console.log('Migration completed successfully');
  } catch (error) {
    console.error('Migration failed. Full error:', error);
    if (error.message) console.error('Error message:', error.message);
    if (error.stack) console.error('Stack trace:', error.stack);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

migrate();
