const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Enhanced Finance (Monetary Donations)
exports.getAll = async () => {
  const result = await pool.query(`
    SELECT f.id, f.user_id, f.donor_name, f.description, f.amount, f.type, f.method, 
           f.status, f.donation_date, f.donation_type, f.is_anonymous, f.estimated_value,
           f.quantity, f.unit, f.condition_status, f.received_by, f.notes, f.created_at,
           u.name as received_by_name
    FROM finance f 
    LEFT JOIN users u ON f.received_by = u.id
    WHERE f.donation_type = 'monetary'
    ORDER BY f.donation_date DESC
  `);
  return result.rows.map(row => ({
    ...row,
    donation_date: row.donation_date ? row.donation_date.toISOString().split('T')[0] : null,
    created_at: row.created_at ? row.created_at.toISOString().split('T')[0] : null
  }));
};

exports.add = async ({ user_id, donor_name, description, amount, type, method, status, donation_date, donation_type, is_anonymous, estimated_value, quantity, unit, condition_status, received_by, notes }) => {
  const result = await pool.query(
    `INSERT INTO finance (user_id, donor_name, description, amount, type, method, status, donation_date, 
                         donation_type, is_anonymous, estimated_value, quantity, unit, condition_status, received_by, notes) 
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) 
     RETURNING id, user_id, donor_name, description, amount, type, method, status, donation_date, 
               donation_type, is_anonymous, estimated_value, quantity, unit, condition_status, received_by, notes, created_at`,
    [user_id, donor_name, description, amount, type, method, status, donation_date, donation_type, is_anonymous, estimated_value, quantity, unit, condition_status, received_by, notes]
  );
  return result.rows[0];
};

exports.update = async (id, { user_id, donor_name, description, amount, type, method, status, donation_date, donation_type, is_anonymous, estimated_value, quantity, unit, condition_status, received_by, notes }) => {
  const result = await pool.query(
    `UPDATE finance SET user_id = $1, donor_name = $2, description = $3, amount = $4, type = $5, 
                        method = $6, status = $7, donation_date = $8, donation_type = $9, is_anonymous = $10,
                        estimated_value = $11, quantity = $12, unit = $13, condition_status = $14, 
                        received_by = $15, notes = $16 
     WHERE id = $17 
     RETURNING id, user_id, donor_name, description, amount, type, method, status, donation_date,
               donation_type, is_anonymous, estimated_value, quantity, unit, condition_status, received_by, notes, created_at`,
    [user_id, donor_name, description, amount, type, method, status, donation_date, donation_type, is_anonymous, estimated_value, quantity, unit, condition_status, received_by, notes, id]
  );
  return result.rows[0];
};

exports.delete = async (id) => {
  await pool.query('DELETE FROM finance WHERE id = $1', [id]);
};

// In-Kind Donations
exports.getAllInKind = async () => {
  const result = await pool.query(`
    SELECT ik.*, u.name as received_by_name
    FROM in_kind_donations ik
    LEFT JOIN users u ON ik.received_by = u.id
    ORDER BY ik.received_date DESC
  `);
  return result.rows;
};

exports.addInKind = async ({ donor_name, donor_phone, donor_email, item_name, item_description, quantity, unit, estimated_value, condition_status, category, purpose, received_date, received_by, is_anonymous, status, notes }) => {
  const result = await pool.query(
    `INSERT INTO in_kind_donations (donor_name, donor_phone, donor_email, item_name, item_description, 
                                   quantity, unit, estimated_value, condition_status, category, purpose, 
                                   received_date, received_by, is_anonymous, status, notes) 
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) 
     RETURNING *`,
    [donor_name, donor_phone, donor_email, item_name, item_description, quantity, unit, estimated_value, condition_status, category, purpose, received_date, received_by, is_anonymous, status, notes]
  );
  return result.rows[0];
};

exports.updateInKind = async (id, { donor_name, donor_phone, donor_email, item_name, item_description, quantity, unit, estimated_value, condition_status, category, purpose, received_date, received_by, is_anonymous, status, notes }) => {
  const result = await pool.query(
    `UPDATE in_kind_donations SET donor_name = $1, donor_phone = $2, donor_email = $3, item_name = $4,
                                  item_description = $5, quantity = $6, unit = $7, estimated_value = $8,
                                  condition_status = $9, category = $10, purpose = $11, received_date = $12,
                                  received_by = $13, is_anonymous = $14, status = $15, notes = $16
     WHERE id = $17 
     RETURNING *`,
    [donor_name, donor_phone, donor_email, item_name, item_description, quantity, unit, estimated_value, condition_status, category, purpose, received_date, received_by, is_anonymous, status, notes, id]
  );
  return result.rows[0];
};

exports.deleteInKind = async (id) => {
  await pool.query('DELETE FROM in_kind_donations WHERE id = $1', [id]);
};

// Tithes and Offerings
exports.getAllTithesOfferings = async () => {
  const result = await pool.query(`
    SELECT tithes.*, m.user_id, u.name as member_name, u.email as member_email,
           receiver.name as received_by_name
    FROM tithes_offerings tithes
    JOIN members m ON tithes.member_id = m.id
    JOIN users u ON m.user_id = u.id
    LEFT JOIN users receiver ON tithes.received_by = receiver.id
    ORDER BY tithes.service_date DESC
  `);
  return result.rows;
};

exports.addTithesOfferings = async ({ member_id, service_date, tithe_amount, offering_amount, special_offering_amount, special_offering_purpose, payment_method, is_anonymous, received_by, notes }) => {
  const result = await pool.query(
    `INSERT INTO tithes_offerings (member_id, service_date, tithe_amount, offering_amount, 
                                  special_offering_amount, special_offering_purpose, payment_method, 
                                  is_anonymous, received_by, notes) 
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) 
     RETURNING *`,
    [member_id, service_date, tithe_amount, offering_amount, special_offering_amount, special_offering_purpose, payment_method, is_anonymous, received_by, notes]
  );
  return result.rows[0];
};

exports.updateTithesOfferings = async (id, { member_id, service_date, tithe_amount, offering_amount, special_offering_amount, special_offering_purpose, payment_method, is_anonymous, received_by, notes }) => {
  const result = await pool.query(
    `UPDATE tithes_offerings SET member_id = $1, service_date = $2, tithe_amount = $3, offering_amount = $4,
                                  special_offering_amount = $5, special_offering_purpose = $6, payment_method = $7,
                                  is_anonymous = $8, received_by = $9, notes = $10
     WHERE id = $11 
     RETURNING *`,
    [member_id, service_date, tithe_amount, offering_amount, special_offering_amount, special_offering_purpose, payment_method, is_anonymous, received_by, notes, id]
  );
  return result.rows[0];
};

exports.deleteTithesOfferings = async (id) => {
  await pool.query('DELETE FROM tithes_offerings WHERE id = $1', [id]);
};

// Donation Categories
exports.getDonationCategories = async () => {
  const result = await pool.query('SELECT * FROM donation_categories WHERE is_active = true ORDER BY name');
  return result.rows;
};

// Donation Purposes
exports.getDonationPurposes = async () => {
  const result = await pool.query('SELECT * FROM donation_purposes WHERE is_active = true ORDER BY name');
  return result.rows;
};

// Budget
exports.getBudget = async () => {
  const result = await pool.query('SELECT id, category, budgeted, spent, remaining, created_at FROM budget ORDER BY id');
  return result.rows;
};

exports.addBudget = async ({ category, budgeted, spent }) => {
  // Prevent duplicate categories
  const existing = await pool.query('SELECT id FROM budget WHERE LOWER(category) = LOWER($1)', [category]);
  if (existing.rows.length > 0) {
    throw new Error('Budget category already exists.');
  }
  const remaining = budgeted - spent;
  const result = await pool.query(
    'INSERT INTO budget (category, budgeted, spent, remaining) VALUES ($1, $2, $3, $4) RETURNING id, category, budgeted, spent, remaining, created_at',
    [category, budgeted, spent, remaining]
  );
  return result.rows[0];
};

// Add a transaction to budget history
exports.addBudgetTransaction = async ({ budget_id, amount, description }) => {
  const result = await pool.query(
    'INSERT INTO budget_transactions (budget_id, amount, description) VALUES ($1, $2, $3) RETURNING *',
    [budget_id, amount, description]
  );
  // Update spent and remaining in budget table
  await pool.query(
    'UPDATE budget SET spent = spent + $1, remaining = budgeted - (spent + $1), updated_at = CURRENT_TIMESTAMP WHERE id = $2',
    [amount, budget_id]
  );
  return result.rows[0];
};

// Fetch budget transaction history
exports.getBudgetTransactions = async (budget_id) => {
  const result = await pool.query(
    'SELECT * FROM budget_transactions WHERE budget_id = $1 ORDER BY created_at DESC',
    [budget_id]
  );
  return result.rows;
};

// Update budget (edit budgeted/spent)
exports.updateBudget = async (id, { category, budgeted, spent }) => {
  const remaining = budgeted - spent;
  const result = await pool.query(
    'UPDATE budget SET category = $1, budgeted = $2, spent = $3, remaining = $4, updated_at = CURRENT_TIMESTAMP WHERE id = $5 RETURNING id, category, budgeted, spent, remaining, created_at',
    [category, budgeted, spent, remaining, id]
  );
  return result.rows[0];
};

exports.deleteBudget = async (id) => {
  await pool.query('DELETE FROM budget WHERE id = $1', [id]);
};

// Recurring Donations
exports.getRecurringDonations = async () => {
  const result = await pool.query('SELECT id, donor, amount, frequency, type, next_date, status, created_at FROM recurring_donations ORDER BY id');
  return result.rows;
};

exports.addRecurringDonation = async ({ donor, amount, frequency, type, nextDate, status }) => {
  const result = await pool.query(
    'INSERT INTO recurring_donations (donor, amount, frequency, type, next_date, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, donor, amount, frequency, type, next_date, status, created_at',
    [donor, amount, frequency, type, nextDate, status]
  );
  return result.rows[0];
};

exports.updateRecurringDonation = async (id, { donor, amount, frequency, type, nextDate, status }) => {
  const result = await pool.query(
    'UPDATE recurring_donations SET donor = $1, amount = $2, frequency = $3, type = $4, next_date = $5, status = $6 WHERE id = $7 RETURNING id, donor, amount, frequency, type, next_date, status, created_at',
    [donor, amount, frequency, type, nextDate, status, id]
  );
  return result.rows[0];
};

exports.deleteRecurringDonation = async (id) => {
  await pool.query('DELETE FROM recurring_donations WHERE id = $1', [id]);
};

// Dashboard Statistics
exports.getDashboardStats = async () => {
  const result = await pool.query(`
    SELECT 
      (SELECT COUNT(*) FROM finance WHERE donation_type = 'monetary') as monetary_count,
      (SELECT COUNT(*) FROM in_kind_donations) as inkind_count,
      (SELECT COUNT(*) FROM tithes_offerings) as tithes_count,
      (SELECT COALESCE(SUM(amount), 0) FROM finance WHERE donation_type = 'monetary') as total_monetary,
      (SELECT COALESCE(SUM(estimated_value), 0) FROM in_kind_donations) as total_inkind_value,
      (SELECT COALESCE(SUM(tithe_amount + offering_amount + special_offering_amount), 0) FROM tithes_offerings) as total_tithes_offerings
  `);
  return result.rows[0];
}; 

// VOLUNTEERS
exports.addVolunteer = async ({ member_id, role, events, availability, phone, history }) => {
  const result = await pool.query(
    'INSERT INTO volunteers (member_id, role, events, availability, phone, history) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
    [member_id, role, events, availability, phone, history]
  );
  return result.rows[0];
};

exports.getVolunteers = async () => {
  const result = await pool.query('SELECT * FROM volunteers ORDER BY created_at DESC');
  return result.rows;
};

exports.getVolunteerByMember = async (member_id) => {
  const result = await pool.query('SELECT * FROM volunteers WHERE member_id = $1', [member_id]);
  return result.rows;
};

exports.updateVolunteer = async (id, data) => {
  const fields = Object.keys(data);
  const values = Object.values(data);
  if (fields.length === 0) return null;
  const setClause = fields.map((f, i) => `${f} = $${i + 1}`).join(', ');
  const result = await pool.query(
    `UPDATE volunteers SET ${setClause} WHERE id = $${fields.length + 1} RETURNING *`,
    [...values, id]
  );
  return result.rows[0];
};

exports.deleteVolunteer = async (id) => {
  await pool.query('DELETE FROM volunteers WHERE id = $1', [id]);
  return { success: true };
}; 