const attendanceModel = require('../models/attendanceModel');

exports.addAttendance = async (req, res) => {
  try {
    const { member_id, attended_at, section, notes, attendance_key } = req.body;
    const record = await attendanceModel.add({ member_id, attended_at, section, notes, attendance_key });
    res.status(201).json(record);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getWeekAttendance = async (req, res) => {
  try {
    const { start, end } = req.query;
    const count = await attendanceModel.getWeekAttendance(start, end);
    res.json({ count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAllAttendance = async (req, res) => {
  try {
    const records = await attendanceModel.getAll();
    res.json(records);
  } catch (err) {
    console.error('getAllAttendance error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.getAttendanceBySection = async (req, res) => {
  try {
    const { section } = req.query;
    if (!section) return res.status(400).json({ error: 'Section is required' });
    const records = await attendanceModel.getBySection(section);
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAttendanceByMember = async (req, res) => {
  try {
    const { member_id } = req.params;
    const records = await attendanceModel.getByMember(member_id);
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAttendanceByDateRange = async (req, res) => {
  try {
    const { start, end } = req.query;
    if (!start || !end) return res.status(400).json({ error: 'Start and end dates are required' });
    const records = await attendanceModel.getByDateRange(start, end);
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAttendanceBySections = async (req, res) => {
  try {
    const { sections } = req.query;
    if (!sections) return res.status(400).json({ error: 'Sections are required' });
    const sectionList = sections.split(',').map(s => s.trim());
    const records = await attendanceModel.getBySections(sectionList);
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAttendanceByMemberAdvanced = async (req, res) => {
  try {
    const { member_id } = req.params;
    const { start, end, sections } = req.query;
    const sectionList = sections ? sections.split(',').map(s => s.trim()) : [];
    const records = await attendanceModel.getByMemberAdvanced({ member_id, start, end, sections: sectionList });
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}; 