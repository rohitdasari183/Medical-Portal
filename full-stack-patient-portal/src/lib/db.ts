// Database connection module for PostgreSQL using pg package
// Handles connection pooling for efficient query execution
import { Pool } from 'pg'
if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL is not set. Check your .env.local file.')
}
// Load environment variables for database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 20, // Maximum connections in pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
})

/**
 * Test database connection on module load
 */
pool.on('connect', () => {
  console.log('✅ PostgreSQL connected successfully')
})

pool.on('error', (err:any) => {
  console.error('❌ PostgreSQL connection error:', err)
})

/**
 * Execute a query with automatic connection management
 */
export async function query<T = any>(
  text: string,
  params?: any[]
): Promise<{ rows: T[] }> {
  try {
    const result = await pool.query(text, params)
    return result
  } catch (error) {
    console.error('Database query error:', error)
    throw error
  }
}

/**
 * Get active connection count (for debugging)
 */
export async function getConnectionCount(): Promise<number> {
  const result = await pool.query('SELECT count(*)::int as count FROM pg_stat_activity WHERE state = \'active\'')
  return result.rows[0].count
}

// Export pool for advanced usage if needed
export { pool }
export type { PoolClient } from 'pg'
