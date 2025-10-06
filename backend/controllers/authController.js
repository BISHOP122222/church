require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const userRes = await pool.query(
      'SELECT users.id, users.name, users.email, users.password_hash, users.must_change_password, roles.name AS role FROM users JOIN roles ON users.role_id = roles.id WHERE users.email = $1',
      [email]
    );
    if (!userRes.rows.length) return res.status(401).json({ error: 'Invalid credentials' });
    const user = userRes.rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );
    res.cookie('token', token, {
      httpOnly: true,
      secure: false, // set to true if using HTTPS
      sameSite: 'lax', // or 'none' if using HTTPS and cross-site
      maxAge: 24 * 60 * 60 * 1000 // 1 day
    });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role }, mustChangePassword: user.must_change_password });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.register = async (req, res) => {
  const { name, email, password, role = 'member' } = req.body;
  try {
    // Check if user exists
    const userRes = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (userRes.rows.length) return res.status(400).json({ error: 'Email already registered' });
    // Get role id
    const roleRes = await pool.query('SELECT id FROM roles WHERE name = $1', [role]);
    if (!roleRes.rows.length) return res.status(400).json({ error: 'Invalid role' });
    const role_id = roleRes.rows[0].id;
    // Hash password
    const password_hash = await bcrypt.hash(password, 10);
    // Generate verification token
    const verification_token = crypto.randomBytes(32).toString('hex');
    // Insert user
    const insertRes = await pool.query(
      'INSERT INTO users (name, email, password_hash, role_id, verification_token) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email',
      [name, email, password_hash, role_id, verification_token]
    );
    // Simulate sending verification email
    console.log(`Email verification link: http://localhost:4000/api/auth/verify-email?token=${verification_token}`);
    res.status(201).json({ user: insertRes.rows[0], message: 'Registration successful. Please check your email to verify your account.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.requestPasswordReset = async (req, res) => {
  const { email } = req.body;
  try {
    const userRes = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (!userRes.rows.length) return res.status(200).json({ message: 'If that email exists, a reset link has been sent.' });
    const reset_token = crypto.randomBytes(32).toString('hex');
    const reset_token_expires = new Date(Date.now() + 3600 * 1000); // 1 hour
    await pool.query('UPDATE users SET reset_token = $1, reset_token_expires = $2 WHERE email = $3', [reset_token, reset_token_expires, email]);
    // Simulate sending email
    console.log(`Password reset link: http://localhost:4000/api/auth/reset-password?token=${reset_token}`);
    res.json({ message: 'If that email exists, a reset link has been sent.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.resetPassword = async (req, res) => {
  const { token, password } = req.body;
  try {
    const userRes = await pool.query('SELECT id, reset_token_expires FROM users WHERE reset_token = $1', [token]);
    if (!userRes.rows.length) return res.status(400).json({ error: 'Invalid or expired token' });
    const user = userRes.rows[0];
    if (user.reset_token_expires < new Date()) return res.status(400).json({ error: 'Token expired' });
    const password_hash = await bcrypt.hash(password, 10);
    await pool.query('UPDATE users SET password_hash = $1, reset_token = NULL, reset_token_expires = NULL WHERE id = $2', [password_hash, user.id]);
    res.json({ message: 'Password reset successful' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.verifyEmail = async (req, res) => {
  const { token } = req.query;
  try {
    const userRes = await pool.query('SELECT id FROM users WHERE verification_token = $1', [token]);
    if (!userRes.rows.length) return res.status(400).json({ error: 'Invalid or expired token' });
    await pool.query('UPDATE users SET email_verified = TRUE, verification_token = NULL WHERE id = $1', [userRes.rows[0].id]);
    res.json({ message: 'Email verified successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}; 