require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const roles = ['admin', 'staff', 'member'];

(async () => {
  try {
    for (const name of roles) {
      await pool.query('INSERT INTO roles (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [name]);
    }
    console.log('Roles seeded successfully!');
  } catch (err) {
    console.error('Error seeding roles:', err);
  } finally {
    await pool.end();
  }
})(); 