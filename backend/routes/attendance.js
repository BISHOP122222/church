const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { authenticateJWT } = require('../middleware/authMiddleware');

// POST /api/attendance - add attendance record
router.post('/', authenticateJWT, attendanceController.addAttendance);

// GET /api/attendance - list all attendance records
router.get('/', authenticateJWT, attendanceController.getAllAttendance);

// GET /api/attendance/week?start=YYYY-MM-DD&end=YYYY-MM-DD - get weekly attendance count
router.get('/week', authenticateJWT, attendanceController.getWeekAttendance);

// GET /api/attendance/section?section=SectionName - get attendance by section
router.get('/section', authenticateJWT, attendanceController.getAttendanceBySection);

// GET /api/attendance/member/:member_id - get attendance history for a member
router.get('/member/:member_id', authenticateJWT, attendanceController.getAttendanceByMember);

// GET /api/attendance/daterange?start=YYYY-MM-DD&end=YYYY-MM-DD - get attendance by date range
router.get('/daterange', authenticateJWT, attendanceController.getAttendanceByDateRange);

// GET /api/attendance/sections?sections=Section1,Section2 - get attendance by multiple sections
router.get('/sections', authenticateJWT, attendanceController.getAttendanceBySections);

// GET /api/attendance/member/:member_id/advanced?start=YYYY-MM-DD&end=YYYY-MM-DD&sections=Section1,Section2 - advanced per-member
router.get('/member/:member_id/advanced', authenticateJWT, attendanceController.getAttendanceByMemberAdvanced);

module.exports = router; 