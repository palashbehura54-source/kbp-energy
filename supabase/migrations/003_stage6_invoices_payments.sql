-- =============================================================================
-- KBP ENERGY PRIVATE LIMITED — STAGE 6 INVOICES & PAYMENTS SCHEMA EXTENSIONS
-- Migration: 003_stage6_invoices_payments.sql
-- =============================================================================

-- 1. Add optional status column to invoices table for status tracking
ALTER TABLE IF EXISTS invoices
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'UNPAID'
CHECK (status IN ('UNPAID', 'PARTIALLY_PAID', 'PAID', 'OVERDUE'));

CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);

-- 2. Add optional project_id column to payments for direct project-level payment queries
ALTER TABLE IF EXISTS payments
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id) ON DELETE RESTRICT;

CREATE INDEX IF NOT EXISTS idx_payments_project_id ON payments(project_id);
