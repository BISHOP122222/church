require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const schema = `
-- Roles Table
CREATE TABLE IF NOT EXISTS roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role_id INTEGER REFERENCES roles(id)
);

-- Members Table
CREATE TABLE IF NOT EXISTS members (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  join_date DATE,
  status VARCHAR(50)
);

-- Finance Table
CREATE TABLE IF NOT EXISTS finance (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  donor_name VARCHAR(100),
  description VARCHAR(255) NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  type VARCHAR(50),
  method VARCHAR(50),
  status VARCHAR(50),
  donation_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Events Table
CREATE TABLE IF NOT EXISTS events (
  id SERIAL PRIMARY KEY,
  organizer_id INTEGER REFERENCES users(id),
  title VARCHAR(200) NOT NULL,
  date DATE NOT NULL
);

-- Communication Table
CREATE TABLE IF NOT EXISTS communication (
  id SERIAL PRIMARY KEY,
  sender_id INTEGER REFERENCES users(id),
  subject VARCHAR(200) NOT NULL,
  body TEXT NOT NULL,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pastoral Table
CREATE TABLE IF NOT EXISTS pastoral (
  id SERIAL PRIMARY KEY,
  requester_id INTEGER REFERENCES users(id),
  request TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Reports Table
CREATE TABLE IF NOT EXISTS reports (
  id SERIAL PRIMARY KEY,
  author_id INTEGER REFERENCES users(id),
  title VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Livestream Table
CREATE TABLE IF NOT EXISTS livestream (
  id SERIAL PRIMARY KEY,
  host_id INTEGER REFERENCES users(id),
  title VARCHAR(200) NOT NULL,
  url TEXT NOT NULL,
  scheduled_at TIMESTAMP
);

-- Giving Table
CREATE TABLE IF NOT EXISTS giving (
  id SERIAL PRIMARY KEY,
  donor_id INTEGER REFERENCES users(id),
  amount NUMERIC(12,2) NOT NULL,
  donated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Attendance Table
CREATE TABLE IF NOT EXISTS attendance (
  id SERIAL PRIMARY KEY,
  member_id INTEGER REFERENCES members(id),
  attended_at DATE NOT NULL
);

-- Visitors Table
CREATE TABLE IF NOT EXISTS visitors (
  id SERIAL PRIMARY KEY,
  member_id INTEGER REFERENCES members(id),
  visit_date DATE NOT NULL,
  notes TEXT
);

-- Add category to members
ALTER TABLE members ADD COLUMN IF NOT EXISTS category VARCHAR(50) DEFAULT 'member';

-- Add password reset and email verification fields
ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token_expires TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS verification_token TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_image_url TEXT;
-- Add additional profile fields to users
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(30);
ALTER TABLE users ADD COLUMN IF NOT EXISTS position VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS branch VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS empNumber VARCHAR(50);
ALTER TABLE users ADD COLUMN IF NOT EXISTS department VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS contact_name VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS contact_phone VARCHAR(30);
ALTER TABLE users ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN DEFAULT FALSE;
`;

const seed = `
-- Seed roles
INSERT INTO roles (name) VALUES ('admin') ON CONFLICT (name) DO NOTHING;
INSERT INTO roles (name) VALUES ('member') ON CONFLICT (name) DO NOTHING;

-- Seed admin user
DO $$
DECLARE admin_role_id INT;
BEGIN
  SELECT id INTO admin_role_id FROM roles WHERE name = 'admin';
  IF NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@church.com') THEN
    INSERT INTO users (name, email, password_hash, role_id, email_verified)
    VALUES ('Admin', 'admin@church.com', '$2b$10$T9eoqRHujJqqYI/lTTSD6uTxVjqpu/CoW8kakSm6uhiIrFFzWArNu', admin_role_id, true);
  END IF;
END $$;

-- Seed sample user for foreign key references
INSERT INTO users (name, email, password_hash, role_id, email_verified)
SELECT 'Sample Member', 'member@church.com', '$2b$10$T9eoqRHujJqqYI/lTTSD6uTxVjqpu/CoW8kakSm6uhiIrFFzWArNu', 2, true
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'member@church.com');

-- Seed sample member
INSERT INTO members (user_id, join_date, status)
SELECT id, CURRENT_DATE, 'active' FROM users WHERE email = 'member@church.com'
AND NOT EXISTS (SELECT 1 FROM members WHERE user_id = (SELECT id FROM users WHERE email = 'member@church.com'));

-- Seed sample giving
INSERT INTO giving (donor_id, amount)
SELECT id, 50000 FROM users WHERE email = 'member@church.com'
AND NOT EXISTS (SELECT 1 FROM giving WHERE donor_id = (SELECT id FROM users WHERE email = 'member@church.com'));
`;

(async () => {
  try {
    await pool.query(schema);
    await pool.query(seed);
    console.log('Database schema and seed data created successfully!');
  } catch (err) {
    console.error('Error creating schema or seeding data:', err);
  } finally {
    await pool.end();
  }
})(); 