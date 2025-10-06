const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const fs = require('fs');
const { Parser } = require('json2csv');

function getDateTrunc(period) {
  switch (period) {
    case 'week': return 'week';
    case 'quarter': return 'quarter';
    case 'year': return 'year';
    default: return 'month';
  }
}

function logToFile(msg) {
  fs.appendFileSync('analytics-error.log', msg + '\n');
}

// GET /api/reports/analytics?period=month|week|quarter|year
exports.getAnalyticsOverview = async (req, res) => {
  try {
    const period = req.query.period || 'month';
    const trunc = getDateTrunc(period);
    // Key Metrics
    logToFile('Querying members...');
    const members = await pool.query('SELECT COUNT(*) FROM members');
    logToFile('Querying attendance...');
    const attendance = await pool.query('SELECT AVG(count) FROM attendance');
    logToFile('Querying finance...');
    const giving = await pool.query(`SELECT SUM(amount) FROM finance WHERE date >= date_trunc('${trunc}', CURRENT_DATE)`);
    logToFile('Querying visitors...');
    const visitors = await pool.query(`SELECT COUNT(*) FROM members WHERE is_visitor = TRUE AND date_joined >= date_trunc('${trunc}', CURRENT_DATE)`);
    logToFile('Querying groups...');
    const groups = await pool.query("SELECT COUNT(*) FROM small_groups WHERE status = 'Active'");
    logToFile('Querying prayers...');
    const prayers = await pool.query("SELECT COUNT(*) FROM prayer_requests WHERE status = 'Active'");

    // Growth Trends (last 4 periods)
    logToFile('Querying membership growth...');
    const membershipGrowth = await pool.query(`SELECT to_char(date_joined, 'Mon') as month, COUNT(*) as current FROM members WHERE date_joined >= date_trunc('year', CURRENT_DATE) GROUP BY month ORDER BY min(date_joined) DESC LIMIT 4`);
    logToFile('Querying attendance growth...');
    const attendanceGrowth = await pool.query(`SELECT to_char(date, 'Mon') as month, AVG(count) as current FROM attendance WHERE date >= date_trunc('year', CURRENT_DATE) GROUP BY month ORDER BY min(date) DESC LIMIT 4`);
    logToFile('Querying giving growth...');
    const givingGrowth = await pool.query(`SELECT to_char(date, 'Mon') as month, SUM(amount) as current FROM finance WHERE date >= date_trunc('year', CURRENT_DATE) GROUP BY month ORDER BY min(date) DESC LIMIT 4`);

    // Top Performers
    logToFile('Querying top service...');
    const topService = await pool.query('SELECT service_name, MAX(count) as attendance FROM attendance GROUP BY service_name ORDER BY attendance DESC LIMIT 1');
    logToFile('Querying top group...');
    const topGroup = await pool.query('SELECT name, members FROM small_groups ORDER BY members DESC LIMIT 1');
    logToFile('Querying top giving month...');
    const topGivingMonth = await pool.query("SELECT to_char(date, 'Month YYYY') as month, SUM(amount) as total FROM finance GROUP BY month ORDER BY total DESC LIMIT 1");
    logToFile('Querying top sermon...');
    const topSermon = await pool.query('SELECT title, views FROM sermons ORDER BY views DESC LIMIT 1');

    res.json({
      keyMetrics: {
        members: members.rows[0].count,
        attendance: Math.round(attendance.rows[0].avg || 0),
        giving: giving.rows[0].sum,
        visitors: visitors.rows[0].count,
        groups: groups.rows[0].count,
        prayers: prayers.rows[0].count
      },
      growth: {
        membership: membershipGrowth.rows,
        attendance: attendanceGrowth.rows,
        giving: givingGrowth.rows
      },
      topPerformers: {
        service: topService.rows[0],
        group: topGroup.rows[0],
        givingMonth: topGivingMonth.rows[0],
        sermon: topSermon.rows[0]
      }
    });
  } catch (err) {
    logToFile('Analytics error: ' + err.message);
    if (err.stack) logToFile(err.stack);
    console.error('Analytics error:', err);
    if (err.stack) console.error(err.stack);
    res.status(500).json({ error: err.message });
  }
};

exports.exportAnalyticsCsv = async (req, res) => {
  try {
    const period = req.query.period || 'month';
    const trunc = getDateTrunc(period);
    // Key Metrics
    const members = await pool.query('SELECT COUNT(*) FROM members');
    const attendance = await pool.query('SELECT AVG(count) FROM attendance');
    const giving = await pool.query(`SELECT SUM(amount) FROM finance WHERE date >= date_trunc('${trunc}', CURRENT_DATE)`);
    const visitors = await pool.query(`SELECT COUNT(*) FROM members WHERE is_visitor = TRUE AND date_joined >= date_trunc('${trunc}', CURRENT_DATE)`);
    const groups = await pool.query("SELECT COUNT(*) FROM small_groups WHERE status = 'Active'");
    const prayers = await pool.query("SELECT COUNT(*) FROM prayer_requests WHERE status = 'Active'");
    // Compose analytics data
    const analytics = [{
      members: members.rows[0].count,
      attendance: Math.round(attendance.rows[0].avg || 0),
      giving: giving.rows[0].sum,
      visitors: visitors.rows[0].count,
      groups: groups.rows[0].count,
      prayers: prayers.rows[0].count
    }];
    const parser = new Parser();
    const csv = parser.parse(analytics);
    res.header('Content-Type', 'text/csv');
    res.attachment(`analytics-${period}.csv`);
    res.send(csv);
  } catch (err) {
    logToFile('Analytics export error: ' + err.message);
    res.status(500).json({ error: err.message });
  }
}; 