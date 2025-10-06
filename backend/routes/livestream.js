const express = require('express');
const router = express.Router();
const livestreamController = require('../controllers/livestreamController');
const { authenticateJWT, requireRole } = require('../middleware/authMiddleware');

// GET /api/livestream - list all streams (authenticated)
router.get('/', authenticateJWT, livestreamController.getAllStreams);

// POST /api/livestream - add a new stream (admin only)
router.post('/', authenticateJWT, requireRole('admin'), livestreamController.addStream);

module.exports = router; 