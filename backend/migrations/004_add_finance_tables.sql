-- Migration: Add budget and recurring_donations tables
-- Date: 2024-01-20

-- Create budget table
CREATE TABLE IF NOT EXISTS budget (
    id SERIAL PRIMARY KEY,
    category VARCHAR(255) NOT NULL,
    budgeted DECIMAL(10,2) NOT NULL DEFAULT 0,
    spent DECIMAL(10,2) NOT NULL DEFAULT 0,
    remaining DECIMAL(10,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create recurring_donations table
CREATE TABLE IF NOT EXISTS recurring_donations (
    id SERIAL PRIMARY KEY,
    donor VARCHAR(255) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    frequency VARCHAR(50) NOT NULL DEFAULT 'Monthly',
    type VARCHAR(100) NOT NULL,
    next_date DATE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample budget data
INSERT INTO budget (category, budgeted, spent, remaining) VALUES
('Ministry Programs', 15000, 12000, 3000),
('Facilities', 8000, 7500, 500),
('Staff Salaries', 25000, 25000, 0),
('Outreach', 5000, 3200, 1800)
ON CONFLICT DO NOTHING;

-- Insert sample recurring donations data
INSERT INTO recurring_donations (donor, amount, frequency, type, next_date, status) VALUES
('Mike Davis', 200, 'Monthly', 'Tithe', '2024-02-01', 'Active'),
('Emily Wilson', 50, 'Weekly', 'Offering', '2024-01-21', 'Active')
ON CONFLICT DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_budget_category ON budget(category);
CREATE INDEX IF NOT EXISTS idx_recurring_donor ON recurring_donations(donor);
CREATE INDEX IF NOT EXISTS idx_recurring_status ON recurring_donations(status);
CREATE INDEX IF NOT EXISTS idx_recurring_next_date ON recurring_donations(next_date); 