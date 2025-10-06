const express = require('express');
const router = express.Router();
const communicationController = require('../controllers/communicationController');
const { authenticateJWT, requireRole } = require('../middleware/authMiddleware');

// GET /api/communication - list all messages (authenticated)
router.get('/', authenticateJWT, communicationController.getAllMessages);

// GET /api/communication/:id - get message by id
router.get('/:id', authenticateJWT, communicationController.getMessageById);

// POST /api/communication - add a new message (authenticated)
router.post('/', authenticateJWT, communicationController.addMessage);

// PUT /api/communication/:id - update message (authenticated)
router.put('/:id', authenticateJWT, communicationController.updateMessage);

// DELETE /api/communication/:id - delete message (authenticated)
router.delete('/:id', authenticateJWT, communicationController.deleteMessage);

module.exports = router; 