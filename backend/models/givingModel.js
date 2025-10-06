const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

exports.getAll = async () => {
  const result = await pool.query('SELECT id, donor_id, amount, donated_at FROM giving ORDER BY id');
  return result.rows;
};

exports.add = async ({ donor, amount }) => {
  const result = await pool.query(
    'INSERT INTO giving (donor, amount) VALUES ($1, $2) RETURNING id, donor, amount',
    [donor, amount]
  );
  return result.rows[0];
}; 