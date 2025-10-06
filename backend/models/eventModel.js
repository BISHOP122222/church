const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

exports.getAll = async () => {
  const result = await pool.query('SELECT id, title, date, time, type, attendees, volunteers, room, status FROM events ORDER BY date DESC');
  return result.rows.map(row => ({
    ...row,
    date: row.date ? row.date.toISOString().split('T')[0] : null
  }));
};

exports.add = async ({ title, date, time, type, attendees, volunteers, room, status }) => {
  const result = await pool.query(
    'INSERT INTO events (title, date, time, type, attendees, volunteers, room, status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id, title, date, time, type, attendees, volunteers, room, status',
    [title, date, time, type, attendees, volunteers, room, status]
  );
  return result.rows[0];
};

exports.update = async (id, { title, date, time, type, attendees, volunteers, room, status }) => {
  const result = await pool.query(
    'UPDATE events SET title=$1, date=$2, time=$3, type=$4, attendees=$5, volunteers=$6, room=$7, status=$8 WHERE id=$9 RETURNING id, title, date, time, type, attendees, volunteers, room, status',
    [title, date, time, type, attendees, volunteers, room, status, id]
  );
  return result.rows[0];
};

exports.delete = async (id) => {
  await pool.query('DELETE FROM events WHERE id=$1', [id]);
  return { success: true };
};

// ROOMS
exports.addRoom = async ({ name, capacity }) => {
  const result = await pool.query(
    'INSERT INTO rooms (name, capacity) VALUES ($1, $2) RETURNING *',
    [name, capacity]
  );
  return result.rows[0];
};

exports.getRooms = async () => {
  const result = await pool.query('SELECT * FROM rooms ORDER BY id');
  return result.rows;
};

exports.updateRoom = async (id, data) => {
  const fields = Object.keys(data);
  const values = Object.values(data);
  if (fields.length === 0) return null;
  const setClause = fields.map((f, i) => `${f} = $${i + 1}`).join(', ');
  const result = await pool.query(
    `UPDATE rooms SET ${setClause} WHERE id = $${fields.length + 1} RETURNING *`,
    [...values, id]
  );
  return result.rows[0];
};

exports.deleteRoom = async (id) => {
  await pool.query('DELETE FROM rooms WHERE id = $1', [id]);
  return { success: true };
};

exports.bookRoom = async (id, { next_booking }) => {
  const result = await pool.query(
    'UPDATE rooms SET status = $1, next_booking = $2 WHERE id = $3 RETURNING *',
    ['Booked', next_booking, id]
  );
  return result.rows[0];
}; 