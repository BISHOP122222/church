const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

exports.getAll = async () => {
  const result = await pool.query('SELECT id, request, requester FROM pastoral ORDER BY id');
  return result.rows;
};

exports.add = async ({ request, requester }) => {
  const result = await pool.query(
    'INSERT INTO pastoral (request, requester) VALUES ($1, $2) RETURNING id, request, requester',
    [request, requester]
  );
  return result.rows[0];
};

// PRAYER REQUESTS
exports.getAllPrayerRequests = async () => {
  const result = await pool.query('SELECT * FROM prayer_requests ORDER BY date_submitted DESC');
  return result.rows;
};
exports.getPrayerRequestById = async (id) => {
  const result = await pool.query('SELECT * FROM prayer_requests WHERE id = $1', [id]);
  return result.rows[0];
};
exports.addPrayerRequest = async (data) => {
  const { requester, request, category, date_submitted, status, answered, confidential } = data;
  const result = await pool.query(
    'INSERT INTO prayer_requests (requester, request, category, date_submitted, status, answered, confidential) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
    [requester, request, category, date_submitted, status, answered, confidential]
  );
  return result.rows[0];
};
exports.updatePrayerRequest = async (id, data) => {
  const { requester, request, category, date_submitted, status, answered, confidential } = data;
  const result = await pool.query(
    'UPDATE prayer_requests SET requester=$1, request=$2, category=$3, date_submitted=$4, status=$5, answered=$6, confidential=$7 WHERE id=$8 RETURNING *',
    [requester, request, category, date_submitted, status, answered, confidential, id]
  );
  return result.rows[0];
};
exports.deletePrayerRequest = async (id) => {
  await pool.query('DELETE FROM prayer_requests WHERE id=$1', [id]);
  return { success: true };
};

// SMALL GROUPS
exports.getAllGroups = async () => {
  const result = await pool.query('SELECT * FROM small_groups ORDER BY id');
  return result.rows;
};
exports.getGroupById = async (id) => {
  const result = await pool.query('SELECT * FROM small_groups WHERE id = $1', [id]);
  return result.rows[0];
};
exports.addGroup = async (data) => {
  const { name, leader, members, meeting_day, meeting_time, location, status } = data;
  const result = await pool.query(
    'INSERT INTO small_groups (name, leader, members, meeting_day, meeting_time, location, status) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
    [name, leader, members, meeting_day, meeting_time, location, status]
  );
  return result.rows[0];
};
exports.updateGroup = async (id, data) => {
  const { name, leader, members, meeting_day, meeting_time, location, status } = data;
  const result = await pool.query(
    'UPDATE small_groups SET name=$1, leader=$2, members=$3, meeting_day=$4, meeting_time=$5, location=$6, status=$7 WHERE id=$8 RETURNING *',
    [name, leader, members, meeting_day, meeting_time, location, status, id]
  );
  return result.rows[0];
};
exports.deleteGroup = async (id) => {
  await pool.query('DELETE FROM small_groups WHERE id=$1', [id]);
  return { success: true };
};

// SERMONS
exports.getAllSermons = async () => {
  const result = await pool.query('SELECT * FROM sermons ORDER BY date DESC');
  return result.rows;
};
exports.getSermonById = async (id) => {
  const result = await pool.query('SELECT * FROM sermons WHERE id = $1', [id]);
  return result.rows[0];
};
exports.addSermon = async (data) => {
  const { title, speaker, date, duration, type, views, downloads, file_url, live_stream } = data;
  const result = await pool.query(
    'INSERT INTO sermons (title, speaker, date, duration, type, views, downloads, file_url, live_stream) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *',
    [title, speaker, date, duration, type, views, downloads, file_url, live_stream]
  );
  return result.rows[0];
};
exports.updateSermon = async (id, data) => {
  const { title, speaker, date, duration, type, views, downloads, file_url, live_stream } = data;
  const result = await pool.query(
    'UPDATE sermons SET title=$1, speaker=$2, date=$3, duration=$4, type=$5, views=$6, downloads=$7, file_url=$8, live_stream=$9 WHERE id=$10 RETURNING *',
    [title, speaker, date, duration, type, views, downloads, file_url, live_stream, id]
  );
  return result.rows[0];
};
exports.deleteSermon = async (id) => {
  await pool.query('DELETE FROM sermons WHERE id=$1', [id]);
  return { success: true };
}; 