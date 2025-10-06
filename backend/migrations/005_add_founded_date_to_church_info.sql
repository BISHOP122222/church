-- Migration: Add founded_date to church_info
ALTER TABLE church_info ADD COLUMN IF NOT EXISTS founded_date DATE; 