import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate as drizzleMigrate } from 'drizzle-orm/node-postgres/migrator';
import pkg from 'pg';
const { Pool } = pkg;
import { join } from 'path';
import { fileURLToPath } from 'url';
import { promises as fs } from 'fs';

// Get the directory path of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = fileURLToPath(new URL('.', import.meta.url));

let pool: pkg.Pool;

// First try using DATABASE_URL if available
if (process.env.DATABASE_URL) {
  console.log('Using DATABASE_URL for connection');
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false // Allow self-signed certificates
    }
  });
} else {
  // Fall back to individual config variables
  const requiredEnvVars = {
    DATABASE_HOST: process.env.DATABASE_HOST,
    DATABASE_PORT: process.env.DATABASE_PORT,
    DATABASE_NAME: process.env.DATABASE_NAME,
    DATABASE_USER: process.env.DATABASE_USER,
    DATABASE_PASSWORD: process.env.DATABASE_PASSWORD
  };

  const missingEnvVars = Object.entries(requiredEnvVars)
    .filter(([_, value]) => !value)
    .map(([key]) => key);

  if (missingEnvVars.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingEnvVars.join(', ')}\n` +
      'Please ensure all database configuration variables are set in your .env file'
    );
  }

  pool = new Pool({
    host: process.env.DATABASE_HOST as string,
    port: parseInt(process.env.DATABASE_PORT as string),
    database: process.env.DATABASE_NAME as string,
    user: process.env.DATABASE_USER as string,
    password: process.env.DATABASE_PASSWORD as string,
    ssl: {
      rejectUnauthorized: false // Allow self-signed certificates
    }
  });
}

// Log successful connection
console.log('Database configuration loaded successfully');

// Main migration function
const migrate = async () => {
  try {
    const db = drizzle(pool);
    
    // Get list of migration files
    const migrationsFolder = join(__dirname, '..', 'migrations');
    const files = await fs.readdir(migrationsFolder);
    const sqlFiles = files.filter(f => f.endsWith('.sql'));

    // Process each migration file
    for (const file of sqlFiles) {
      console.log(`\nProcessing migration: ${file}`);
      
      // Read migration content
      const migrationPath = join(migrationsFolder, file);
      const migrationContent = await fs.readFile(migrationPath, 'utf8');

      // Split into individual statements
      const statements = migrationContent
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0);

      console.log(`Found ${statements.length} statements to execute`);

      // Execute each statement
      for (const statement of statements) {
        await pool.query(statement);
      }
    }

    console.log('\nAll migrations completed successfully');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
};

// Run migrations
migrate().catch(console.error);
