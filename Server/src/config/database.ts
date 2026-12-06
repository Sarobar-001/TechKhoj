import 'dotenv/config';
import pg from 'pg';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function connectDB() {
  try {
    const result = await pool.query('SELECT NOW()');
    console.log('Database connected at', result.rows[0].now);
  } catch (err) {
    console.error('Database connection failed:', (err as Error).message);
    process.exit(1);
  }
}

export default pool;