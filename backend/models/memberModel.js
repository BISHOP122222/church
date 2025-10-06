const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

exports.getAll = async () => {
  const result = await pool.query(`
    SELECT m.id, m.user_id, m.join_date, m.status, m.category, m.home, m.phone, m.family, m.groups,
           u.name, u.email, u.phone as user_phone, u.date_of_birth, u.gender
    FROM members m 
    JOIN users u ON m.user_id = u.id 
    ORDER BY m.id
  `);
  return result.rows.map(row => ({
    ...row,
    join_date: row.join_date ? row.join_date.toISOString().split('T')[0] : null,
    visit_date: row.visit_date ? row.visit_date.toISOString().split('T')[0] : null,
    date_of_birth: row.date_of_birth ? row.date_of_birth.toISOString().split('T')[0] : null
  }));
};

exports.getByCategory = async (category) => {
  const result = await pool.query(`
    SELECT m.id, m.user_id, m.join_date, m.status, m.category, m.home, m.phone, m.family, m.groups,
           u.name, u.email, u.phone as user_phone, u.date_of_birth, u.gender
    FROM members m 
    JOIN users u ON m.user_id = u.id 
    WHERE m.category = $1 
    ORDER BY m.id
  `, [category]);
  return result.rows.map(row => ({
    ...row,
    join_date: row.join_date ? row.join_date.toISOString().split('T')[0] : null,
    visit_date: row.visit_date ? row.visit_date.toISOString().split('T')[0] : null,
    date_of_birth: row.date_of_birth ? row.date_of_birth.toISOString().split('T')[0] : null
  }));
};

exports.addVisitor = async ({ name, email, phone, visit_date, notes, date_of_birth, gender }) => {
  const result = await pool.query(
    'INSERT INTO visitors (name, email, phone, visit_date, notes, date_of_birth, gender) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, name, email, phone, visit_date, notes, date_of_birth, gender',
    [name, email, phone, visit_date, notes, date_of_birth, gender]
  );
  return result.rows[0];
};

exports.add = async ({ name, email, phone, home, joinDate, status, date_of_birth, gender, family, groups }) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Check for duplicate email first
    const existingUser = await client.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      throw new Error('A user with this email already exists. Cannot add member.');
    }
    
    // Create a user first
    const userRes = await client.query(
      'INSERT INTO users (name, email, phone, date_of_birth, gender) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, phone, date_of_birth, gender',
      [name, email, phone, date_of_birth, gender]
    );
    const user = userRes.rows[0];
    
    // Create a member record linked to the user
    const memberRes = await client.query(
      'INSERT INTO members (user_id, join_date, status, home, phone, family, groups) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, user_id, join_date, status, home, phone, family, groups',
      [user.id, joinDate, status, home, phone, family, groups]
    );
    
    await client.query('COMMIT');
    
    // Return member data with user info
    return { ...memberRes.rows[0], ...user };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

exports.update = async (id, data) => {
  // Accepts family and groups fields
  const fields = ['join_date', 'status', 'home', 'phone', 'family', 'groups'];
  const setClause = fields
    .filter(f => data[f] !== undefined)
    .map((f, i) => `${f} = $${i + 1}`)
    .join(', ');
  const values = fields.filter(f => data[f] !== undefined).map(f => data[f]);
  if (!setClause) return null;
  const result = await pool.query(
    `UPDATE members SET ${setClause} WHERE id = $${values.length + 1} RETURNING *`,
    [...values, id]
  );
  return result.rows[0];
};

exports.delete = async (id) => {
  await pool.query('DELETE FROM members WHERE id = $1', [id]);
};

exports.convertVisitorToMember = async (visitorId) => {
  // Set category to 'member' for the given member id
  const result = await pool.query(
    'UPDATE members SET category = $1 WHERE id = $2 RETURNING *',
    ['member', visitorId]
  );
  return result.rows[0];
}; 

// Add getAllVisitors to fetch all visitors from the visitors table
exports.getAllVisitors = async () => {
  const result = await pool.query('SELECT id, name, email, phone, visit_date, notes, date_of_birth, gender FROM visitors ORDER BY id DESC');
  return result.rows.map(row => ({
    ...row,
    visit_date: row.visit_date ? row.visit_date.toISOString().split('T')[0] : null,
    date_of_birth: row.date_of_birth ? row.date_of_birth.toISOString().split('T')[0] : null,
    gender: row.gender || null
  }));
}; 

// Delete a visitor by id
exports.deleteVisitor = async (id) => {
  await pool.query('DELETE FROM visitors WHERE id = $1', [id]);
};

// Convert a visitor to a member (from visitors table)
exports.convertVisitorToMemberFromVisitors = async (visitorId) => {
  // Get visitor details
  const visitorRes = await pool.query('SELECT * FROM visitors WHERE id = $1', [visitorId]);
  if (visitorRes.rows.length === 0) throw new Error('Visitor not found');
  const visitor = visitorRes.rows[0];
  // Check for duplicate email
  const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [visitor.email]);
  if (existingUser.rows.length > 0) {
    throw new Error('A user with this email already exists. Cannot convert visitor to member.');
  }
  // Create a user (with name, email, phone from visitor)
  const hashedPassword = await bcrypt.hash('defaultPassword123', 10);
  const userRes = await pool.query(
    'INSERT INTO users (name, email, password_hash, phone, email_verified) VALUES ($1, $2, $3, $4, $5) RETURNING id',
    [visitor.name, visitor.email, hashedPassword, visitor.phone, false]
  );
  // Create a member record linked to the user, set join_date to now
  const memberRes = await pool.query(
    'INSERT INTO members (user_id, join_date, status, category, home, phone) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
    [userRes.rows[0].id, new Date(), 'Active', 'member', null, visitor.phone]
  );
  // Delete the visitor
  await pool.query('DELETE FROM visitors WHERE id = $1', [visitorId]);
  return memberRes.rows[0];
}; 

exports.getVolunteerHistory = async (member_id) => {
  const result = await pool.query('SELECT * FROM volunteers WHERE member_id = $1 ORDER BY created_at DESC', [member_id]);
  return result.rows;
}; 