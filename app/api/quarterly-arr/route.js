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
      WITH quarter_ends AS (
        SELECT year, quarter, end_date FROM (VALUES
          (2023, 1, '2023-03-30'::date),
          (2023, 2, '2023-06-30'::date),
          (2023, 3, '2023-09-30'::date),
          (2023, 4, '2023-12-30'::date),
          (2024, 1, '2024-03-30'::date),
          (2024, 2, '2024-06-30'::date),
          (2024, 3, '2024-09-30'::date),
          (2024, 4, '2024-12-30'::date)
        ) AS qe(year, quarter, end_date)
      )
      SELECT 
        'Q' || qe.quarter || ' ' || qe.year AS quarter_label,
        qe.end_date AS quarter_end_date,
        COALESCE((SUM(t.amount) / 100.0) * 12, 0) AS arr
      FROM quarter_ends qe
      LEFT JOIN transactions t ON 
        DATE(t.created) = qe.end_date
        AND t.status = 'succeeded'
      GROUP BY qe.year, qe.quarter, qe.end_date
      ORDER BY qe.year, qe.quarter;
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