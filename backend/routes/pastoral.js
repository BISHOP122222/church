const express = require('express');
const router = express.Router();
const pastoralController = require('../controllers/pastoralController');
const { authenticateJWT, requireRole } = require('../middleware/authMiddleware');

// PRAYER REQUESTS CRUD
router.get('/prayer-requests', authenticateJWT, pastoralController.getAllPrayerRequests);
router.get('/prayer-requests/:id', authenticateJWT, pastoralController.getPrayerRequestById);
router.post('/prayer-requests', authenticateJWT, requireRole('admin'), pastoralController.addPrayerRequest);
router.put('/prayer-requests/:id', authenticateJWT, requireRole('admin'), pastoralController.updatePrayerRequest);
router.delete('/prayer-requests/:id', authenticateJWT, requireRole('admin'), pastoralController.deletePrayerRequest);

// SMALL GROUPS CRUD
router.get('/groups', authenticateJWT, pastoralController.getAllGroups);
router.get('/groups/:id', authenticateJWT, pastoralController.getGroupById);
router.post('/groups', authenticateJWT, requireRole('admin'), pastoralController.addGroup);
router.put('/groups/:id', authenticateJWT, requireRole('admin'), pastoralController.updateGroup);
router.delete('/groups/:id', authenticateJWT, requireRole('admin'), pastoralController.deleteGroup);

// SERMONS CRUD
router.get('/sermons', authenticateJWT, pastoralController.getAllSermons);
router.get('/sermons/:id', authenticateJWT, pastoralController.getSermonById);
router.post('/sermons', authenticateJWT, requireRole('admin'), pastoralController.addSermon);
router.put('/sermons/:id', authenticateJWT, requireRole('admin'), pastoralController.updateSermon);
router.delete('/sermons/:id', authenticateJWT, requireRole('admin'), pastoralController.deleteSermon);

module.exports = router; 