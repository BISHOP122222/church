const express = require('express');
const router = express.Router();
const reportsController = require('../controllers/reportsController');
const analyticsController = require('../controllers/analyticsController');
const { authenticateJWT, requireRole } = require('../middleware/authMiddleware');

// Analytics endpoint FIRST
router.get('/analytics', authenticateJWT, analyticsController.getAnalyticsOverview);
router.get('/analytics/export', authenticateJWT, analyticsController.exportAnalyticsCsv);

// CRUD and export routes for reports
router.get('/:id', authenticateJWT, reportsController.getReportById);
router.post('/', authenticateJWT, requireRole('admin'), reportsController.addReport);
router.put('/:id', authenticateJWT, requireRole('admin'), reportsController.updateReport);
router.delete('/:id', authenticateJWT, requireRole('admin'), reportsController.deleteReport);
router.post('/:id/run', authenticateJWT, reportsController.runReport);
router.get('/:id/export', authenticateJWT, reportsController.exportReport);
router.get('/:id/export-pdf', authenticateJWT, reportsController.exportReportPdf);

// List all reports
router.get('/', authenticateJWT, reportsController.getAllReports);

module.exports = router; 