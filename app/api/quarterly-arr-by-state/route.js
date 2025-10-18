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
      WITH quarter_data AS (
        SELECT 
          EXTRACT(YEAR FROM created) AS year,
          EXTRACT(QUARTER FROM created) AS quarter,
          MAX(DATE(created)) AS last_day_in_quarter
        FROM transactions
        WHERE status = 'succeeded'
        GROUP BY EXTRACT(YEAR FROM created), EXTRACT(QUARTER FROM created)
      ),
      quarter_state_mrr AS (
        SELECT 
          qd.year,
          qd.quarter,
          qd.last_day_in_quarter,
          t.state,
          SUM(t.amount) / 100.0 AS mrr
        FROM quarter_data qd
        LEFT JOIN transactions t ON 
          DATE(t.created) = qd.last_day_in_quarter
          AND t.status = 'succeeded'
        GROUP BY qd.year, qd.quarter, qd.last_day_in_quarter, t.state
      )
      SELECT 
        'Q' || quarter || ' ' || year AS quarter_label,
        last_day_in_quarter AS quarter_end_date,
        state,
        mrr * 12 AS arr
      FROM quarter_state_mrr
      WHERE state IS NOT NULL
      ORDER BY year, quarter, state;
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