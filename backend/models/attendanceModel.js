const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

exports.add = async ({ member_id, attended_at, section, notes, attendance_key }) => {
  const result = await pool.query(
    'INSERT INTO attendance (member_id, attended_at, section, notes, attendance_key) VALUES ($1, $2, $3, $4, $5) RETURNING id, member_id, attended_at, section, notes, attendance_key',
    [member_id, attended_at, section, notes, attendance_key]
  );
  return result.rows[0];
};

exports.getWeekAttendance = async (startDate, endDate) => {
  const result = await pool.query(
    'SELECT COUNT(DISTINCT member_id) AS count FROM attendance WHERE attended_at BETWEEN $1 AND $2',
    [startDate, endDate]
  );
  return result.rows[0].count;
};

exports.getAll = async () => {
  const result = await pool.query('SELECT id, member_id, attended_at, section, notes, attendance_key FROM attendance ORDER BY attended_at DESC');
  return result.rows.map(row => ({
    ...row,
    attended_at: row.attended_at ? row.attended_at.toISOString().split('T')[0] : null
  }));
};

exports.getBySection = async (section) => {
  const result = await pool.query('SELECT id, member_id, attended_at, section, notes, attendance_key FROM attendance WHERE section = $1 ORDER BY attended_at DESC', [section]);
  return result.rows.map(row => ({
    ...row,
    attended_at: row.attended_at ? row.attended_at.toISOString().split('T')[0] : null
  }));
};

exports.getByMember = async (member_id) => {
  const result = await pool.query('SELECT id, member_id, attended_at, section, notes, attendance_key FROM attendance WHERE member_id = $1 ORDER BY attended_at DESC', [member_id]);
  return result.rows.map(row => ({
    ...row,
    attended_at: row.attended_at ? row.attended_at.toISOString().split('T')[0] : null
  }));
};

exports.getByDateRange = async (start, end) => {
  const result = await pool.query('SELECT id, member_id, attended_at, section, notes, attendance_key FROM attendance WHERE attended_at BETWEEN $1 AND $2 ORDER BY attended_at DESC', [start, end]);
  return result.rows.map(row => ({
    ...row,
    attended_at: row.attended_at ? row.attended_at.toISOString().split('T')[0] : null
  }));
};

exports.getBySections = async (sections) => {
  const placeholders = sections.map((_, i) => `$${i + 1}`).join(',');
  const result = await pool.query(`SELECT id, member_id, attended_at, section, notes, attendance_key FROM attendance WHERE section IN (${placeholders}) ORDER BY attended_at DESC`, sections);
  return result.rows.map(row => ({
    ...row,
    attended_at: row.attended_at ? row.attended_at.toISOString().split('T')[0] : null
  }));
};

exports.getByMemberAdvanced = async ({ member_id, start, end, sections }) => {
  let query = 'SELECT id, member_id, attended_at, section, notes, attendance_key FROM attendance WHERE member_id = $1';
  const params = [member_id];
  let idx = 2;
  if (start && end) {
    query += ` AND attended_at BETWEEN $${idx} AND $${idx + 1}`;
    params.push(start, end);
    idx += 2;
  }
  if (sections && sections.length > 0) {
    const placeholders = sections.map((_, i) => `$${idx + i}`).join(',');
    query += ` AND section IN (${placeholders})`;
    params.push(...sections);
  }
  query += ' ORDER BY attended_at DESC';
  const result = await pool.query(query, params);
  return result.rows.map(row => ({
    ...row,
    attended_at: row.attended_at ? row.attended_at.toISOString().split('T')[0] : null
  }));
}; 