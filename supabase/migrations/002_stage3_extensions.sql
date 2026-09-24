-- =============================================================================
-- KBP ENERGY PRIVATE LIMITED — STAGE 3 SCHEMA EXTENSIONS
-- Migration: 002_stage3_extensions.sql
-- =============================================================================

-- 1. Add structured expense_type enum column to expenses (no text matching)
ALTER TABLE expenses
ADD COLUMN IF NOT EXISTS expense_type TEXT NOT NULL DEFAULT 'OTHER'
CHECK (expense_type IN ('LABOUR_TRANSPORTATION', 'LABOUR_FOOD', 'LABOUR_ACCOMMODATION', 'OTHER'));

CREATE INDEX IF NOT EXISTS idx_expenses_expense_type ON expenses(expense_type);

-- 2. Add optional project_id to salaries (project allocation vs company overhead)
ALTER TABLE salaries
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id) ON DELETE RESTRICT;

CREATE INDEX IF NOT EXISTS idx_salaries_project_id ON salaries(project_id);
