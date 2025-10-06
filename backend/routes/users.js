const express = require('express');
const router = express.Router();
const usersController = require('../controllers/usersController');
const { authenticateJWT, requireRole } = require('../middleware/authMiddleware');

// Get current user's profile
router.get('/me', authenticateJWT, usersController.getMe);

// Update current user's profile
router.put('/me', authenticateJWT, usersController.updateMe);

// Change password
router.post('/change-password', authenticateJWT, usersController.changePassword);

// Upload profile image
router.post('/upload-profile-image', authenticateJWT, usersController.uploadProfileImage);

// Admin: list all users
router.get('/', authenticateJWT, requireRole('admin'), usersController.listUsers);

// Admin: create new user
router.post('/', authenticateJWT, requireRole('admin'), usersController.createUser);

module.exports = router; 