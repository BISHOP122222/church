require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcrypt');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const email = 'admin@church.com';
const name = 'Admin User';
const password = 'admin123';

(async () => {
  try {
    // Get admin role id
    const roleRes = await pool.query("SELECT id FROM roles WHERE name = 'admin' LIMIT 1");
    if (!roleRes.rows.length) throw new Error('Admin role not found. Seed roles first.');
    const role_id = roleRes.rows[0].id;

    // Check if user exists
    const userRes = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (userRes.rows.length) {
      console.log('Admin user already exists.');
      return;
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);
    await pool.query(
      'INSERT INTO users (name, email, password_hash, role_id) VALUES ($1, $2, $3, $4)',
      [name, email, password_hash, role_id]
    );
    console.log('Admin user seeded successfully!');
  } catch (err) {
    console.error('Error seeding admin user:', err);
  } finally {
    await pool.end();
  }
})(); 