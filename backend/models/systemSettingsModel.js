const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

exports.get = async (key) => {
  const result = await pool.query('SELECT * FROM system_settings WHERE key = $1', [key]);
  return result.rows[0];
};

exports.update = async (key, value) => {
  const result = await pool.query(
    `INSERT INTO system_settings (key, value, updated_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (key) DO UPDATE SET value = $2, updated_at = NOW()
     RETURNING *`,
    [key, value]
  );
  return result.rows[0];
}; 