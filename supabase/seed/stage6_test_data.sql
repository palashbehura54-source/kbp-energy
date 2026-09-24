-- =============================================================================
-- KBP ENERGY PRIVATE LIMITED — STAGE 6 INVOICES & PAYMENTS TEST SEED SCRIPT
-- =============================================================================

-- Ensure schema extensions are present
ALTER TABLE IF EXISTS invoices
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'UNPAID'
CHECK (status IN ('UNPAID', 'PARTIALLY_PAID', 'PAID', 'OVERDUE'));

ALTER TABLE IF EXISTS payments
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id) ON DELETE RESTRICT;

DO $$
DECLARE
  v_company_id UUID := '00000000-0000-0000-0000-000000000001';
  v_cust1_id UUID := '11111111-1111-1111-1111-111111111101'; -- Rajesh Sharma
  v_cust2_id UUID := '11111111-1111-1111-1111-111111111102'; -- Anita Patnaik
  v_proj1_id UUID := '22222222-2222-2222-2222-222222222201'; -- Solar Rooftop 150kW
  v_proj2_id UUID := '22222222-2222-2222-2222-222222222202'; -- Ground-Mount Solar Plant 500kW

  v_inv1_id UUID := '88888888-8888-8888-8888-888888888801';
  v_inv2_id UUID := '88888888-8888-8888-8888-888888888802';
  v_inv3_id UUID := '88888888-8888-8888-8888-888888888803';

  v_pay1_id UUID := '99999999-9999-9999-9999-999999999901';
  v_pay2_id UUID := '99999999-9999-9999-9999-999999999902';
BEGIN
  -- 1. Insert Invoices
  INSERT INTO invoices (id, company_id, invoice_number, date, due_date, customer_id, project_id, subtotal, gst_amount, total_amount, description, notes)
  VALUES
    (v_inv1_id, v_company_id, '[TEST] INV-001', '2026-09-10', '2026-09-25', v_cust2_id, v_proj1_id, 423728.81, 76271.19, 500000.00, 'Phase 1 - Solar Module Delivery & Inverter Structure', 'Standard 15-day payment term')
  ON CONFLICT (id) DO UPDATE SET
    invoice_number = EXCLUDED.invoice_number,
    total_amount = EXCLUDED.total_amount,
    subtotal = EXCLUDED.subtotal,
    gst_amount = EXCLUDED.gst_amount,
    deleted_at = NULL;

  INSERT INTO invoices (id, company_id, invoice_number, date, due_date, customer_id, project_id, subtotal, gst_amount, total_amount, description, notes)
  VALUES
    (v_inv2_id, v_company_id, '[TEST] INV-002', '2026-09-12', '2026-09-30', v_cust2_id, v_proj1_id, 254237.29, 45762.71, 300000.00, 'Phase 2 - Electrical Cabling & Metering Setup', 'Net 18 days')
  ON CONFLICT (id) DO UPDATE SET
    invoice_number = EXCLUDED.invoice_number,
    total_amount = EXCLUDED.total_amount,
    subtotal = EXCLUDED.subtotal,
    gst_amount = EXCLUDED.gst_amount,
    deleted_at = NULL;

  INSERT INTO invoices (id, company_id, invoice_number, date, due_date, customer_id, project_id, subtotal, gst_amount, total_amount, description, notes)
  VALUES
    (v_inv3_id, v_company_id, '[TEST] INV-003', '2026-09-15', '2026-10-15', v_cust1_id, v_proj2_id, 635593.22, 114406.78, 750000.00, 'Initial Advance Milestone - 500kW Solar Installation', 'Advance milestone invoice')
  ON CONFLICT (id) DO UPDATE SET
    invoice_number = EXCLUDED.invoice_number,
    total_amount = EXCLUDED.total_amount,
    subtotal = EXCLUDED.subtotal,
    gst_amount = EXCLUDED.gst_amount,
    deleted_at = NULL;

  -- 2. Insert Payments
  INSERT INTO payments (id, company_id, date, invoice_id, customer_id, project_id, amount, payment_method, reference_number, notes)
  VALUES
    (v_pay1_id, v_company_id, '2026-09-15', v_inv1_id, v_cust2_id, v_proj1_id, 200000.00, 'Bank Transfer', '[TEST] UTR982347101', 'NEFT transfer for Phase 1 advance')
  ON CONFLICT (id) DO UPDATE SET
    amount = EXCLUDED.amount,
    payment_method = EXCLUDED.payment_method,
    reference_number = EXCLUDED.reference_number,
    deleted_at = NULL;

  INSERT INTO payments (id, company_id, date, invoice_id, customer_id, project_id, amount, payment_method, reference_number, notes)
  VALUES
    (v_pay2_id, v_company_id, '2026-09-18', v_inv2_id, v_cust2_id, v_proj1_id, 300000.00, 'Bank Transfer', '[TEST] UTR982347102', 'RTGS transfer full settlement of INV-002')
  ON CONFLICT (id) DO UPDATE SET
    amount = EXCLUDED.amount,
    payment_method = EXCLUDED.payment_method,
    reference_number = EXCLUDED.reference_number,
    deleted_at = NULL;

  RAISE NOTICE 'Stage 6 Invoices & Payments test data seeded successfully.';
END $$;
