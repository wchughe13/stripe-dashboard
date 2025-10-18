import { Pool } from 'pg';
import { NextResponse } from 'next/server';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

export async function GET() {
  try {
    const query = `
      SELECT 
        customer_id,
        COUNT(*) AS transaction_count,
        SUM(amount) / 100.0 AS total_revenue
      FROM transactions
      WHERE 
        status = 'succeeded'
        AND created >= '2023-12-31'
        AND created <= '2024-12-30'
      GROUP BY customer_id
      ORDER BY total_revenue DESC
      LIMIT 10;
    `;

    const result = await pool.query(query);
    
    return NextResponse.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Database error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}