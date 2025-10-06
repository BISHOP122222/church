require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const app = express();
const port = process.env.PORT || 4000;

// PostgreSQL connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

// Root route
app.get('/', (req, res) => {
  res.send('Church Management Backend API is running.');
});

// Example: Test DB connection route
app.get('/db-test', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ time: result.rows[0].now });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('UNCAUGHT ERROR:', err.stack || err);
  res.status(500).json({ error: err.message || 'Something went wrong!' });
});

// Placeholder for future routes
const churchInfoRoutes = require('./routes/churchInfo');
const systemSettingsRoutes = require('./routes/systemSettings');
app.use('/api/members', require('./routes/members'));
app.use('/api/events', require('./routes/events'));
app.use('/api/finance', require('./routes/finance'));
app.use('/api/communication', require('./routes/communication'));
app.use('/api/pastoral', require('./routes/pastoral'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/livestream', require('./routes/livestream'));
app.use('/api/giving', require('./routes/giving'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/church-info', churchInfoRoutes);
app.use('/api/system-settings', systemSettingsRoutes);
// Add more routes here as you expand modules

app.listen(port, () => {
  console.log(`Backend server running on port ${port}`);
}); 