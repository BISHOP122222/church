const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

exports.getAll = async () => {
  const result = await pool.query('SELECT id, title, url FROM livestream ORDER BY id');
  return result.rows;
};

exports.add = async ({ title, url }) => {
  const result = await pool.query(
    'INSERT INTO livestream (title, url) VALUES ($1, $2) RETURNING id, title, url',
    [title, url]
  );
  return result.rows[0];
}; 