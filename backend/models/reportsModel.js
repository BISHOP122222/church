const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

exports.getAll = async () => {
  const result = await pool.query('SELECT id, name, type, filters, schedule, last_run FROM reports ORDER BY id');
  return result.rows;
};

exports.getById = async (id) => {
  const result = await pool.query('SELECT id, name, type, filters, schedule, last_run FROM reports WHERE id = $1', [id]);
  return result.rows[0];
};

exports.add = async ({ name, type, filters, schedule }) => {
  const result = await pool.query(
    'INSERT INTO reports (name, type, filters, schedule, last_run) VALUES ($1, $2, $3, $4, NOW()) RETURNING id, name, type, filters, schedule, last_run',
    [name, type, filters, schedule]
  );
  return result.rows[0];
};

exports.update = async (id, { name, type, filters, schedule }) => {
  const result = await pool.query(
    'UPDATE reports SET name=$1, type=$2, filters=$3, schedule=$4 WHERE id=$5 RETURNING id, name, type, filters, schedule, last_run',
    [name, type, filters, schedule, id]
  );
  return result.rows[0];
};

exports.delete = async (id) => {
  await pool.query('DELETE FROM reports WHERE id=$1', [id]);
  return { success: true };
};

// Simulate running a report (in real use, generate data based on filters/type)
exports.run = async (id) => {
  const report = await exports.getById(id);
  // Here you would generate the report data based on type/filters
  // For now, just return the report definition
  return report;
}; 