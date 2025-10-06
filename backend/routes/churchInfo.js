const express = require('express');
const router = express.Router();
const churchInfoController = require('../controllers/churchInfoController');
const { authenticateJWT, requireRole } = require('../middleware/authMiddleware');

router.get('/', authenticateJWT, churchInfoController.getChurchInfo);
router.put('/', authenticateJWT, requireRole('admin'), churchInfoController.updateChurchInfo);

module.exports = router; 