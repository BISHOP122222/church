const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

exports.getAll = async () => {
  const result = await pool.query('SELECT id, type, subject, recipients, sentDate, status, openRate, body FROM communication ORDER BY id');
  return result.rows;
};

exports.add = async ({ type, subject, recipients, sentDate, status, openRate, body }) => {
  const result = await pool.query(
    'INSERT INTO communication (type, subject, recipients, sentDate, status, openRate, body) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, type, subject, recipients, sentDate, status, openRate, body',
    [type, subject, recipients, sentDate, status, openRate, body]
  );
  return result.rows[0];
};

exports.update = async (id, { type, subject, recipients, sentDate, status, openRate, body }) => {
  const result = await pool.query(
    'UPDATE communication SET type=$1, subject=$2, recipients=$3, sentDate=$4, status=$5, openRate=$6, body=$7 WHERE id=$8 RETURNING id, type, subject, recipients, sentDate, status, openRate, body',
    [type, subject, recipients, sentDate, status, openRate, body, id]
  );
  return result.rows[0];
};

exports.delete = async (id) => {
  await pool.query('DELETE FROM communication WHERE id=$1', [id]);
  return { success: true };
}; 