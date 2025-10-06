const express = require('express');
const router = express.Router();
const systemSettingsController = require('../controllers/systemSettingsController');
const { authenticateJWT, requireRole } = require('../middleware/authMiddleware');

router.get('/:key', authenticateJWT, systemSettingsController.getSetting);
router.put('/:key', authenticateJWT, requireRole('admin'), systemSettingsController.updateSetting);

module.exports = router; 