const express = require('express');
const router = express.Router();
const financeController = require('../controllers/financeController');
const { authenticateJWT, requireRole } = require('../middleware/authMiddleware');

// Enhanced Finance (Monetary Donations)
router.get('/', authenticateJWT, financeController.getAllFinance);
router.post('/', authenticateJWT, requireRole('admin'), financeController.addFinance);
router.put('/:id', authenticateJWT, requireRole('admin'), financeController.updateFinance);
router.delete('/:id', authenticateJWT, requireRole('admin'), financeController.deleteFinance);

// In-Kind Donations
router.get('/in-kind', authenticateJWT, financeController.getAllInKind);
router.post('/in-kind', authenticateJWT, financeController.addInKind);
router.put('/in-kind/:id', authenticateJWT, requireRole('admin'), financeController.updateInKind);
router.delete('/in-kind/:id', authenticateJWT, requireRole('admin'), financeController.deleteInKind);

// Tithes and Offerings
router.get('/tithes-offerings', authenticateJWT, financeController.getAllTithesOfferings);
router.post('/tithes-offerings', authenticateJWT, financeController.addTithesOfferings);
router.put('/tithes-offerings/:id', authenticateJWT, requireRole('admin'), financeController.updateTithesOfferings);
router.delete('/tithes-offerings/:id', authenticateJWT, requireRole('admin'), financeController.deleteTithesOfferings);

// Donation Categories and Purposes
router.get('/categories', authenticateJWT, financeController.getDonationCategories);
router.get('/purposes', authenticateJWT, financeController.getDonationPurposes);

// Dashboard Statistics
router.get('/stats', authenticateJWT, financeController.getDashboardStats);

// Budget
router.get('/budget', authenticateJWT, financeController.getBudget);
router.post('/budget', authenticateJWT, requireRole('admin'), financeController.addBudget);
router.put('/budget/:id', authenticateJWT, requireRole('admin'), financeController.updateBudget);
router.delete('/budget/:id', authenticateJWT, requireRole('admin'), financeController.deleteBudget);

// Budget Transactions (History/Spending)
router.post('/budget/transaction', authenticateJWT, requireRole('admin'), financeController.addBudgetTransaction);
router.get('/budget/transactions/:budget_id', authenticateJWT, financeController.getBudgetTransactions);

// Recurring Donations
router.get('/recurring', authenticateJWT, financeController.getRecurringDonations);
router.post('/recurring', authenticateJWT, requireRole('admin'), financeController.addRecurringDonation);
router.put('/recurring/:id', authenticateJWT, requireRole('admin'), financeController.updateRecurringDonation);
router.delete('/recurring/:id', authenticateJWT, requireRole('admin'), financeController.deleteRecurringDonation);

// VOLUNTEERS
router.post('/volunteers', authenticateJWT, requireRole('admin'), financeController.addVolunteer);
router.get('/volunteers', authenticateJWT, financeController.getVolunteers);
router.get('/volunteers/member/:member_id', authenticateJWT, financeController.getVolunteerByMember);
router.put('/volunteers/:id', authenticateJWT, requireRole('admin'), financeController.updateVolunteer);
router.delete('/volunteers/:id', authenticateJWT, requireRole('admin'), financeController.deleteVolunteer);

module.exports = router; 