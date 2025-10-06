const express = require('express');
const router = express.Router();
const givingController = require('../controllers/givingController');
const { authenticateJWT, requireRole } = require('../middleware/authMiddleware');

// GET /api/giving - list all donations (authenticated)
router.get('/', authenticateJWT, givingController.getAllDonations);

// POST /api/giving - add a new donation (admin only)
router.post('/', authenticateJWT, requireRole('admin'), givingController.addDonation);

module.exports = router; 