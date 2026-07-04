import { execSync } from 'child_process';
import { Client } from 'pg';

const DATABASE_URL = process.env['DATABASE_URL'] ?? '';

export default async function globalSetup() {
  const url = new URL(DATABASE_URL);
  const dbName = url.pathname.slice(1); // remove leading '/'

  // Connect to the default 'postgres' database to check/create the test DB
  url.pathname = '/postgres';
  const client = new Client({ connectionString: url.toString() });

  try {
    await client.connect();
    const res = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [dbName],
    );

    if (res.rowCount === 0) {
      await client.query(`CREATE DATABASE "${dbName}"`);
      console.log(`Created database: ${dbName}`);
    }
  } finally {
    await client.end();
  }

  // Sync schema
  execSync('pnpm prisma db push --accept-data-loss', {
    cwd: process.cwd(),
    stdio: 'inherit',
    env: { ...process.env, DATABASE_URL },
  });
}
