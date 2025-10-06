const financeModel = require('../models/financeModel');

// Enhanced Finance (Monetary Donations)
exports.getAllFinance = async (req, res) => {
  try {
    const records = await financeModel.getAll();
    res.json(records);
  } catch (err) {
    console.error('getAllFinance error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.addFinance = async (req, res) => {
  try {
    const { user_id, donor_name, description, amount, type, method, status, donation_date, donation_type, is_anonymous, estimated_value, quantity, unit, condition_status, received_by, notes } = req.body;
    const newRecord = await financeModel.add({ user_id, donor_name, description, amount, type, method, status, donation_date, donation_type: donation_type || 'monetary', is_anonymous, estimated_value, quantity, unit, condition_status, received_by, notes });
    res.status(201).json(newRecord);
  } catch (err) {
    console.error('addFinance error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.updateFinance = async (req, res) => {
  try {
    const { id } = req.params;
    const { user_id, donor_name, description, amount, type, method, status, donation_date, donation_type, is_anonymous, estimated_value, quantity, unit, condition_status, received_by, notes } = req.body;
    const updatedRecord = await financeModel.update(id, { user_id, donor_name, description, amount, type, method, status, donation_date, donation_type, is_anonymous, estimated_value, quantity, unit, condition_status, received_by, notes });
    res.json(updatedRecord);
  } catch (err) {
    console.error('updateFinance error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.deleteFinance = async (req, res) => {
  try {
    const { id } = req.params;
    await financeModel.delete(id);
    res.json({ message: 'Donation deleted successfully' });
  } catch (err) {
    console.error('deleteFinance error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

// In-Kind Donations
exports.getAllInKind = async (req, res) => {
  try {
    const records = await financeModel.getAllInKind();
    res.json(records);
  } catch (err) {
    console.error('getAllInKind error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.addInKind = async (req, res) => {
  try {
    const { donor_name, donor_phone, donor_email, item_name, item_description, quantity, unit, estimated_value, condition_status, category, purpose, received_date, received_by, is_anonymous, status, notes } = req.body;
    const newRecord = await financeModel.addInKind({ donor_name, donor_phone, donor_email, item_name, item_description, quantity, unit, estimated_value, condition_status, category, purpose, received_date, received_by, is_anonymous, status: status || 'Received', notes });
    res.status(201).json(newRecord);
  } catch (err) {
    console.error('addInKind error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.updateInKind = async (req, res) => {
  try {
    const { id } = req.params;
    const { donor_name, donor_phone, donor_email, item_name, item_description, quantity, unit, estimated_value, condition_status, category, purpose, received_date, received_by, is_anonymous, status, notes } = req.body;
    const updatedRecord = await financeModel.updateInKind(id, { donor_name, donor_phone, donor_email, item_name, item_description, quantity, unit, estimated_value, condition_status, category, purpose, received_date, received_by, is_anonymous, status, notes });
    res.json(updatedRecord);
  } catch (err) {
    console.error('updateInKind error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.deleteInKind = async (req, res) => {
  try {
    const { id } = req.params;
    await financeModel.deleteInKind(id);
    res.json({ message: 'In-kind donation deleted successfully' });
  } catch (err) {
    console.error('deleteInKind error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

// Tithes and Offerings
exports.getAllTithesOfferings = async (req, res) => {
  try {
    const records = await financeModel.getAllTithesOfferings();
    res.json(records);
  } catch (err) {
    console.error('getAllTithesOfferings error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.addTithesOfferings = async (req, res) => {
  try {
    let { member_id, service_date, tithe_amount, offering_amount, special_offering_amount, special_offering_purpose, payment_method, is_anonymous, received_by, notes } = req.body;
    // Sanitize numeric fields to ensure they are integers and not empty/null
    tithe_amount = parseInt(tithe_amount) || 0;
    offering_amount = parseInt(offering_amount) || 0;
    special_offering_amount = parseInt(special_offering_amount) || 0;
    const newRecord = await financeModel.addTithesOfferings({ member_id, service_date, tithe_amount, offering_amount, special_offering_amount, special_offering_purpose, payment_method, is_anonymous, received_by, notes });
    res.status(201).json(newRecord);
  } catch (err) {
    console.error('addTithesOfferings error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.updateTithesOfferings = async (req, res) => {
  try {
    const { id } = req.params;
    const { member_id, service_date, tithe_amount, offering_amount, special_offering_amount, special_offering_purpose, payment_method, is_anonymous, received_by, notes } = req.body;
    const updatedRecord = await financeModel.updateTithesOfferings(id, { member_id, service_date, tithe_amount, offering_amount, special_offering_amount, special_offering_purpose, payment_method, is_anonymous, received_by, notes });
    res.json(updatedRecord);
  } catch (err) {
    console.error('updateTithesOfferings error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.deleteTithesOfferings = async (req, res) => {
  try {
    const { id } = req.params;
    await financeModel.deleteTithesOfferings(id);
    res.json({ message: 'Tithes and offerings record deleted successfully' });
  } catch (err) {
    console.error('deleteTithesOfferings error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

// Donation Categories and Purposes
exports.getDonationCategories = async (req, res) => {
  try {
    const categories = await financeModel.getDonationCategories();
    res.json(categories);
  } catch (err) {
    console.error('getDonationCategories error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.getDonationPurposes = async (req, res) => {
  try {
    const purposes = await financeModel.getDonationPurposes();
    res.json(purposes);
  } catch (err) {
    console.error('getDonationPurposes error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

// Dashboard Statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const stats = await financeModel.getDashboardStats();
    res.json(stats);
  } catch (err) {
    console.error('getDashboardStats error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

// Budget
exports.getBudget = async (req, res) => {
  try {
    const budget = await financeModel.getBudget();
    res.json(budget);
  } catch (err) {
    console.error('getBudget error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.addBudget = async (req, res) => {
  try {
    const { category, budgeted, spent } = req.body;
    const newBudget = await financeModel.addBudget({ category, budgeted, spent });
    res.status(201).json(newBudget);
  } catch (err) {
    console.error('addBudget error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

// Add a transaction to a budget category
exports.addBudgetTransaction = async (req, res) => {
  try {
    const { budget_id, amount, description } = req.body;
    const transaction = await financeModel.addBudgetTransaction({ budget_id, amount, description });
    res.status(201).json(transaction);
  } catch (err) {
    console.error('addBudgetTransaction error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

// Fetch transaction history for a budget category
exports.getBudgetTransactions = async (req, res) => {
  try {
    const { budget_id } = req.params;
    const transactions = await financeModel.getBudgetTransactions(budget_id);
    res.json(transactions);
  } catch (err) {
    console.error('getBudgetTransactions error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

// Update (edit) a budget category
exports.updateBudget = async (req, res) => {
  try {
    const { id } = req.params;
    const { category, budgeted, spent } = req.body;
    const updated = await financeModel.updateBudget(id, { category, budgeted, spent });
    res.json(updated);
  } catch (err) {
    console.error('updateBudget error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.deleteBudget = async (req, res) => {
  try {
    const { id } = req.params;
    await financeModel.deleteBudget(id);
    res.json({ message: 'Budget category deleted successfully' });
  } catch (err) {
    console.error('deleteBudget error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

// Recurring Donations
exports.getRecurringDonations = async (req, res) => {
  try {
    const recurring = await financeModel.getRecurringDonations();
    res.json(recurring);
  } catch (err) {
    console.error('getRecurringDonations error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.addRecurringDonation = async (req, res) => {
  try {
    const { donor, amount, frequency, type, nextDate, status } = req.body;
    const newRecurring = await financeModel.addRecurringDonation({ donor, amount, frequency, type, nextDate, status });
    res.status(201).json(newRecurring);
  } catch (err) {
    console.error('addRecurringDonation error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.updateRecurringDonation = async (req, res) => {
  try {
    const { id } = req.params;
    const { donor, amount, frequency, type, nextDate, status } = req.body;
    const updatedRecurring = await financeModel.updateRecurringDonation(id, { donor, amount, frequency, type, nextDate, status });
    res.json(updatedRecurring);
  } catch (err) {
    console.error('updateRecurringDonation error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.deleteRecurringDonation = async (req, res) => {
  try {
    const { id } = req.params;
    await financeModel.deleteRecurringDonation(id);
    res.json({ message: 'Recurring donation deleted successfully' });
  } catch (err) {
    console.error('deleteRecurringDonation error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

// Export
exports.exportDonations = async (req, res) => {
  try {
    const donations = await financeModel.getAll();
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=donations.csv');
    
    const csv = [
      ['ID', 'Donor Name', 'Description', 'Amount', 'Type', 'Method', 'Status', 'Date'],
      ...donations.map(d => [d.id, d.donor_name, d.description, d.amount, d.type, d.method, d.status, d.donation_date])
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    
    res.send(csv);
  } catch (err) {
    console.error('exportDonations error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.exportBudget = async (req, res) => {
  try {
    const budget = await financeModel.getBudget();
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=budget.csv');
    
    const csv = [
      ['Category', 'Budgeted', 'Spent', 'Remaining'],
      ...budget.map(b => [b.category, b.budgeted, b.spent, b.remaining])
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    
    res.send(csv);
  } catch (err) {
    console.error('exportBudget error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

// VOLUNTEERS
exports.addVolunteer = async (req, res) => {
  try {
    const volunteer = await financeModel.addVolunteer(req.body);
    res.status(201).json(volunteer);
  } catch (err) {
    console.error('addVolunteer error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.getVolunteers = async (req, res) => {
  try {
    const volunteers = await financeModel.getVolunteers();
    res.json(volunteers);
  } catch (err) {
    console.error('getVolunteers error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.getVolunteerByMember = async (req, res) => {
  try {
    const { member_id } = req.params;
    const volunteers = await financeModel.getVolunteerByMember(member_id);
    res.json(volunteers);
  } catch (err) {
    console.error('getVolunteerByMember error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.updateVolunteer = async (req, res) => {
  try {
    const { id } = req.params;
    const volunteer = await financeModel.updateVolunteer(id, req.body);
    res.json(volunteer);
  } catch (err) {
    console.error('updateVolunteer error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};

exports.deleteVolunteer = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await financeModel.deleteVolunteer(id);
    res.json(result);
  } catch (err) {
    console.error('deleteVolunteer error:', err.stack || err);
    res.status(500).json({ error: err.message });
  }
};