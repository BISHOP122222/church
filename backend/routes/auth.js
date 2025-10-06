const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// POST /api/auth/login
router.post('/login', authController.login);

// POST /api/auth/register
router.post('/register', authController.register);

// POST /api/auth/request-password-reset
router.post('/request-password-reset', authController.requestPasswordReset);

// POST /api/auth/reset-password
router.post('/reset-password', authController.resetPassword);

// GET /api/auth/verify-email
router.get('/verify-email', authController.verifyEmail);

module.exports = router; 