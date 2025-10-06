const express = require('express');
const router = express.Router();
const membersController = require('../controllers/membersController');
const { authenticateJWT } = require('../middleware/authMiddleware');

// GET /api/members - list all members
router.get('/', authenticateJWT, membersController.getAllMembers);

// GET /api/members/category/:category - get members by category
router.get('/category/:category', authenticateJWT, membersController.getMembersByCategory);

// POST /api/members - add a new member
router.post('/', authenticateJWT, membersController.addMember);

// POST /api/members/visitor - add a visitor
router.post('/visitor', authenticateJWT, membersController.addVisitor);

// PATCH /api/members/:id - update member
router.patch('/:id', authenticateJWT, membersController.updateMember);

// DELETE /api/members/:id - delete member
router.delete('/:id', authenticateJWT, membersController.deleteMember);

// POST /api/members/convert/:id - convert visitor to member
router.post('/convert/:id', authenticateJWT, membersController.convertVisitorToMember);

// GET /api/members/visitors - get all visitors (public)
router.get('/visitors', membersController.getAllVisitors);

// DELETE /api/members/visitors/:id - delete a visitor
router.delete('/visitors/:id', membersController.deleteVisitor);
// POST /api/members/visitors/:id/convert - convert a visitor to a member
router.post('/visitors/:id/convert', membersController.convertVisitorToMemberFromVisitors);

module.exports = router; 