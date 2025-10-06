require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });
const crypto = require('crypto');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

exports.getMe = async (req, res) => {
  try {
    const userRes = await pool.query(
      `SELECT id, name, email, email_verified, profile_image_url, phone, position, branch, empNumber, department, contact_name, contact_phone FROM users WHERE id = $1`,
      [req.user.id]
    );
    if (!userRes.rows.length) return res.status(404).json({ error: 'User not found' });
    res.json(userRes.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateMe = async (req, res) => {
  const { name, email, profile_image_url, phone, position, branch, empNumber, department, contact_name, contact_phone } = req.body;
  try {
    await pool.query(
      `UPDATE users SET name = $1, email = $2, profile_image_url = $3, phone = $4, position = $5, branch = $6, empNumber = $7, department = $8, contact_name = $9, contact_phone = $10 WHERE id = $11`,
      [name, email, profile_image_url, phone, position, branch, empNumber, department, contact_name, contact_phone, req.user.id]
    );
    const userRes = await pool.query(
      `SELECT id, name, email, email_verified, profile_image_url, phone, position, branch, empNumber, department, contact_name, contact_phone FROM users WHERE id = $1`,
      [req.user.id]
    );
    res.json(userRes.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.changePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  try {
    const userRes = await pool.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
    if (!userRes.rows.length) return res.status(404).json({ error: 'User not found' });
    const valid = await bcrypt.compare(oldPassword, userRes.rows[0].password_hash);
    if (!valid) return res.status(400).json({ error: 'Old password is incorrect' });
    const password_hash = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [password_hash, req.user.id]);
    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.listUsers = async (req, res) => {
  try {
    const usersRes = await pool.query(`
      SELECT users.id, users.name, users.email, users.email_verified, users.profile_image_url, roles.name AS role
      FROM users
      LEFT JOIN roles ON users.role_id = roles.id
      ORDER BY users.id
    `);
    res.json(usersRes.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createUser = async (req, res) => {
  const { name, email, password, role, branch, empNumber, department, phone, contact_name, contact_phone } = req.body;
  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  try {
    // Get role_id from roles table
    const roleRes = await pool.query('SELECT id FROM roles WHERE name = $1', [role]);
    if (!roleRes.rows.length) return res.status(400).json({ error: 'Invalid role' });
    const role_id = roleRes.rows[0].id;
    // Hash password
    const password_hash = await bcrypt.hash(password, 10);
    // Generate verification token
    const verification_token = crypto.randomBytes(32).toString('hex');
    // Insert user
    const insertRes = await pool.query(
      'INSERT INTO users (name, email, password_hash, role_id, verification_token, must_change_password, branch, empNumber, department, phone, contact_name, contact_phone) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id, name, email',
      [name, email, password_hash, role_id, verification_token, true, branch, empNumber, department, phone, contact_name, contact_phone]
    );
    // Simulate sending verification email
    console.log(`Email verification link: http://localhost:4000/api/auth/verify-email?token=${verification_token}`);
    res.status(201).json({ user: insertRes.rows[0], password });
  } catch (err) {
    if (err.code === '23505') {
      res.status(400).json({ error: 'Email already exists' });
    } else {
      res.status(500).json({ error: err.message });
    }
  }
};

// Profile image upload handler
exports.uploadProfileImage = [upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const result = await cloudinary.uploader.upload_stream({
      folder: 'church-profiles',
      resource_type: 'image',
    }, (error, result) => {
      if (error) return res.status(500).json({ error: error.message });
      res.json({ url: result.secure_url });
    });
    result.end(req.file.buffer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}]; 