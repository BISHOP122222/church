const express = require('express');
const router = express.Router();
const eventsController = require('../controllers/eventsController');
const { authenticateJWT, requireRole } = require('../middleware/authMiddleware');

// ROOMS (put these first)
router.post('/rooms', authenticateJWT, requireRole('admin'), eventsController.addRoom);
router.get('/rooms', authenticateJWT, eventsController.getRooms);
router.put('/rooms/:id', authenticateJWT, requireRole('admin'), eventsController.updateRoom);
router.delete('/rooms/:id', authenticateJWT, requireRole('admin'), eventsController.deleteRoom);
router.post('/rooms/:id/book', authenticateJWT, requireRole('admin'), eventsController.bookRoom);

// EVENTS (put these after)
router.get('/', authenticateJWT, eventsController.getAllEvents);
router.get('/:id', authenticateJWT, eventsController.getEventById);
router.post('/', authenticateJWT, requireRole('admin'), eventsController.addEvent);
router.put('/:id', authenticateJWT, requireRole('admin'), eventsController.updateEvent);
router.delete('/:id', authenticateJWT, requireRole('admin'), eventsController.deleteEvent);

module.exports = router; 