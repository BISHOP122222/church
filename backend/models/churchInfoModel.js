const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

exports.get = async () => {
  const result = await pool.query('SELECT * FROM church_info ORDER BY id LIMIT 1');
  return result.rows[0];
};

exports.update = async ({ name, address, phone, email, website, pastor, founded_date }) => {
  const result = await pool.query(
    `UPDATE church_info SET name=$1, address=$2, phone=$3, email=$4, website=$5, pastor=$6, founded_date=$7, updated_at=NOW() WHERE id=1 RETURNING *`,
    [name, address, phone, email, website, pastor, founded_date]
  );
  return result.rows[0];
}; 