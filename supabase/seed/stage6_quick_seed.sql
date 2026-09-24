-- =============================================================================
-- KBP ENERGY PRIVATE LIMITED — UNIFIED QUICK SEED (STAGES 1–6)
-- Paste this entire block into Supabase SQL Editor and click Run
-- =============================================================================

-- 0. Ensure schema compatibility for Stage 5 & 6 fields
ALTER TABLE IF EXISTS expenses
ADD COLUMN IF NOT EXISTS expense_type TEXT NOT NULL DEFAULT 'OTHER'
CHECK (expense_type IN ('LABOUR_TRANSPORTATION', 'LABOUR_FOOD', 'LABOUR_ACCOMMODATION', 'OTHER'));

ALTER TABLE IF EXISTS salaries
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id) ON DELETE RESTRICT;

ALTER TABLE IF EXISTS invoices
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'UNPAID'
CHECK (status IN ('UNPAID', 'PARTIALLY_PAID', 'PAID', 'OVERDUE'));

ALTER TABLE IF EXISTS payments
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id) ON DELETE RESTRICT;

DO $$
DECLARE
  c UUID := '00000000-0000-0000-0000-000000000001';
  u1 UUID := '11111111-1111-1111-1111-111111111101';
  u2 UUID := '11111111-1111-1111-1111-111111111102';
  p1 UUID := '22222222-2222-2222-2222-222222222201';
  p2 UUID := '22222222-2222-2222-2222-222222222202';
  p3 UUID := '22222222-2222-2222-2222-222222222203';
  w1 UUID := '33333333-3333-3333-3333-333333333301';
  w2 UUID := '33333333-3333-3333-3333-333333333302';
  w3 UUID := '33333333-3333-3333-3333-333333333303';
  w4 UUID := '33333333-3333-3333-3333-333333333304';
  w5 UUID := '33333333-3333-3333-3333-333333333305';
  inv1 UUID := '88888888-8888-8888-8888-888888888801';
  inv2 UUID := '88888888-8888-8888-8888-888888888802';
  inv3 UUID := '88888888-8888-8888-8888-888888888803';
  pay1 UUID := '99999999-9999-9999-9999-999999999901';
  pay2 UUID := '99999999-9999-9999-9999-999999999902';
BEGIN
  -- 1. Customers
  INSERT INTO customers (id, company_id, name, company_name, email) VALUES
    (u1, c, '[TEST] Rajesh Sharma', '[TEST] Odisha Solar Infrastructure Ltd', 'rajesh@odishasolar.test'),
    (u2, c, '[TEST] Anita Patnaik', '[TEST] Eastern Green Energies Pvt Ltd', 'anita@easterngreen.test')
  ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, company_name = EXCLUDED.company_name;

  -- 2. Projects
  INSERT INTO projects (id, company_id, name, customer_id, start_date, end_date, status, contract_amount) VALUES
    (p1, c, '[TEST] Solar Rooftop 150kW — Infocity Site', u2, '2026-08-01', '2026-11-30', 'ONGOING', 1250000),
    (p2, c, '[TEST] Ground-Mount Solar Plant 500kW — Khordha', u1, '2026-07-15', '2026-12-31', 'ONGOING', 3800000),
    (p3, c, '[TEST] Substation & HT Cabling Work', u1, '2026-09-01', '2026-10-15', 'PENDING', 450000)
  ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, contract_amount = EXCLUDED.contract_amount;

  -- 3. Workers
  INSERT INTO workers (id, company_id, name, worker_type, default_daily_rate, active) VALUES
    (w1, c, '[TEST] Ramesh Kumar', 'Labourer', 450, true),
    (w2, c, '[TEST] Suresh Mohanty', 'Skilled Worker', 650, true),
    (w3, c, '[TEST] Manoj Nayak', 'Supervisor', 900, true),
    (w4, c, '[TEST] Bijay Sahu', 'Labourer', 450, true),
    (w5, c, '[TEST] Deepak Barik', 'Skilled Worker', 700, true)
  ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, default_daily_rate = EXCLUDED.default_daily_rate;

  -- 4. Attendance (5 days)
  INSERT INTO attendance (company_id, worker_id, attendance_date, status, notes) VALUES
    (c, w1, '2026-09-19', 'Present', '[TEST] Infocity'), (c, w2, '2026-09-19', 'Present', '[TEST] Infocity'), (c, w3, '2026-09-19', 'Present', '[TEST] Supervise'), (c, w4, '2026-09-19', 'Absent', '[TEST] Leave'), (c, w5, '2026-09-19', 'Present', '[TEST] Testing'),
    (c, w1, '2026-09-20', 'Present', '[TEST] Khordha'), (c, w2, '2026-09-20', 'Present', '[TEST] Wiring'), (c, w3, '2026-09-20', 'Present', '[TEST] Supervise'), (c, w4, '2026-09-20', 'Present', '[TEST] Unload'), (c, w5, '2026-09-20', 'Half Day', '[TEST] Half'),
    (c, w1, '2026-09-21', 'Present', '[TEST] Mount'), (c, w2, '2026-09-21', 'Absent', '[TEST] Sick'), (c, w3, '2026-09-21', 'Present', '[TEST] Supervise'), (c, w4, '2026-09-21', 'Present', '[TEST] Labour'), (c, w5, '2026-09-21', 'Present', '[TEST] Testing'),
    (c, w1, '2026-09-22', 'Present', '[TEST] Site'), (c, w2, '2026-09-22', 'Present', '[TEST] Site'), (c, w3, '2026-09-22', 'Present', '[TEST] Site'), (c, w4, '2026-09-22', 'Present', '[TEST] Site'), (c, w5, '2026-09-22', 'Present', '[TEST] Site'),
    (c, w1, '2026-09-23', 'Present', '[TEST] Site'), (c, w2, '2026-09-23', 'Present', '[TEST] Site'), (c, w3, '2026-09-23', 'Present', '[TEST] Site'), (c, w4, '2026-09-23', 'Absent', '[TEST] Leave'), (c, w5, '2026-09-23', 'Present', '[TEST] Site')
  ON CONFLICT (company_id, worker_id, attendance_date) DO UPDATE SET status = EXCLUDED.status;

  -- 5. Materials (Project 1 = ₹215k, Project 2 = ₹60k)
  INSERT INTO materials (id, company_id, project_id, name, quantity, unit, rate, supplier, payment_status, date, notes) VALUES
    ('44444444-4444-4444-4444-444444444401', c, p1, '[TEST] Solar DC Aluminium Cable 10sqmm', 10, 'Coils', 2500, '[TEST] Polycab Wires Ltd', 'PAID', '2026-09-15', '[TEST] Cable'),
    ('44444444-4444-4444-4444-444444444402', c, p1, '[TEST] 540W Mono PERC Solar Panels', 20, 'Nos', 9500, '[TEST] Tata Power Solar', 'PAID', '2026-09-16', '[TEST] Panels'),
    ('44444444-4444-4444-4444-444444444403', c, p2, '[TEST] HDG Structure Channels 80x40', 50, 'Nos', 1200, '[TEST] Utkal Steel Syndicate', 'PENDING', '2026-09-18', '[TEST] Steel')
  ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, quantity = EXCLUDED.quantity, rate = EXCLUDED.rate;

  -- 6. Labour (Project 1 = ₹18.2k wages, ₹3.5k adv | Project 2 = ₹8.4k wages, ₹2.4k adv)
  INSERT INTO labour (id, company_id, worker_id, project_id, date, days, daily_rate, advance_paid, notes) VALUES
    ('55555555-5555-5555-5555-555555555501', c, w1, p1, '2026-09-20', 10, 450, 1500, '[TEST] Mounting'),
    ('55555555-5555-5555-5555-555555555502', c, w2, p1, '2026-09-20', 10, 650, 2000, '[TEST] Wiring'),
    ('55555555-5555-5555-5555-555555555503', c, w3, p1, '2026-09-20', 8, 900, 0, '[TEST] Supervise'),
    ('55555555-5555-5555-5555-555555555504', c, w5, p2, '2026-09-22', 12, 700, 2400, '[TEST] Cabling')
  ON CONFLICT (id) DO UPDATE SET days = EXCLUDED.days, daily_rate = EXCLUDED.daily_rate, advance_paid = EXCLUDED.advance_paid;

  -- 7. Expenses (Project Direct + Company Overheads)
  INSERT INTO expenses (id, company_id, project_id, expense_type, description, amount, paid_by, payment_method, date, notes) VALUES
    ('66666666-6666-6666-6666-666666666601', c, p1, 'LABOUR_TRANSPORTATION', '[TEST] Site team daily pickup van', 3000, '[TEST] Site Supervisor', 'Cash', '2026-09-18', '[TEST] Transport'),
    ('66666666-6666-6666-6666-666666666602', c, p1, 'LABOUR_FOOD', '[TEST] Site worker lunch & refreshments', 2000, '[TEST] Site Supervisor', 'UPI', '2026-09-19', '[TEST] Food'),
    ('66666666-6666-6666-6666-666666666603', c, p1, 'LABOUR_ACCOMMODATION', '[TEST] Site technician room rental', 4500, '[TEST] Admin Manager', 'Bank Transfer', '2026-09-15', '[TEST] Room'),
    ('66666666-6666-6666-6666-666666666604', c, p1, 'OTHER', '[TEST] Local hardware consumables', 1500, '[TEST] Site Engineer', 'Cash', '2026-09-17', '[TEST] Hardware'),
    ('66666666-6666-6666-6666-666666666605', c, p2, 'LABOUR_TRANSPORTATION', '[TEST] Khordha site tractor fuel', 5000, '[TEST] Site Supervisor', 'Cash', '2026-09-20', '[TEST] Fuel'),
    ('66666666-6666-6666-6666-666666666611', c, NULL, 'LABOUR_TRANSPORTATION', '[TEST] Head office travel & courier', 2500, '[TEST] Director', 'Bank Transfer', '2026-09-21', '[TEST] Travel'),
    ('66666666-6666-6666-6666-666666666612', c, NULL, 'LABOUR_FOOD', '[TEST] Head office pantry refreshments', 1500, '[TEST] Office Admin', 'UPI', '2026-09-20', '[TEST] Pantry'),
    ('66666666-6666-6666-6666-666666666613', c, NULL, 'LABOUR_ACCOMMODATION', '[TEST] Corporate guest house utility', 6000, '[TEST] Director', 'Bank Transfer', '2026-09-01', '[TEST] Guest House'),
    ('66666666-6666-6666-6666-666666666614', c, NULL, 'OTHER', '[TEST] Office broadband & stationery', 3500, '[TEST] Office Admin', 'UPI', '2026-09-05', '[TEST] Office')
  ON CONFLICT (id) DO UPDATE SET description = EXCLUDED.description, amount = EXCLUDED.amount;

  -- 8. Salaries (Project Allocated = ₹32k | Company = ₹40k + ₹25.5k = ₹65.5k)
  INSERT INTO salaries (id, company_id, project_id, employee_name, month, basic_salary, bonus, advance, other_deduction, payment_status, payment_date, notes) VALUES
    ('77777777-7777-7777-7777-777777777701', c, p1, '[TEST] Amit Verma (Project Engineer)', '2026-09', 30000, 2000, 0, 0, 'PAID', '2026-09-22', '[TEST] Allocated to Project 1'),
    ('77777777-7777-7777-7777-777777777711', c, NULL, '[TEST] Sunita Patel (Accounts Officer)', '2026-09', 45000, 0, 5000, 0, 'PAID', '2026-09-22', '[TEST] Office Accounts'),
    ('77777777-7777-7777-7777-777777777712', c, NULL, '[TEST] Prakash Behera (Office Admin)', '2026-09', 25000, 1000, 0, 500, 'PAID', '2026-09-22', '[TEST] Office Admin')
  ON CONFLICT (id) DO UPDATE SET employee_name = EXCLUDED.employee_name, basic_salary = EXCLUDED.basic_salary;

  -- 9. Invoices (Stage 6)
  INSERT INTO invoices (id, company_id, invoice_number, date, due_date, customer_id, project_id, subtotal, gst_amount, total_amount, description, notes) VALUES
    (inv1, c, '[TEST] INV-001', '2026-09-10', '2026-09-25', u2, p1, 423728.81, 76271.19, 500000.00, 'Phase 1 - Solar Module Delivery & Inverter Structure', 'Standard 15-day payment term'),
    (inv2, c, '[TEST] INV-002', '2026-09-12', '2026-09-30', u2, p1, 254237.29, 45762.71, 300000.00, 'Phase 2 - Electrical Cabling & Metering Setup', 'Net 18 days'),
    (inv3, c, '[TEST] INV-003', '2026-09-15', '2026-10-15', u1, p2, 635593.22, 114406.78, 750000.00, 'Initial Advance Milestone - 500kW Solar Installation', 'Advance milestone invoice')
  ON CONFLICT (id) DO UPDATE SET invoice_number = EXCLUDED.invoice_number, total_amount = EXCLUDED.total_amount, subtotal = EXCLUDED.subtotal, gst_amount = EXCLUDED.gst_amount, deleted_at = NULL;

  -- 10. Payments (Stage 6)
  INSERT INTO payments (id, company_id, date, invoice_id, customer_id, project_id, amount, payment_method, reference_number, notes) VALUES
    (pay1, c, '2026-09-15', inv1, u2, p1, 200000.00, 'Bank Transfer', '[TEST] UTR982347101', 'NEFT transfer for Phase 1 advance'),
    (pay2, c, '2026-09-18', inv2, u2, p1, 300000.00, 'Bank Transfer', '[TEST] UTR982347102', 'RTGS transfer full settlement of INV-002')
  ON CONFLICT (id) DO UPDATE SET amount = EXCLUDED.amount, payment_method = EXCLUDED.payment_method, reference_number = EXCLUDED.reference_number, deleted_at = NULL;

  RAISE NOTICE 'Stages 1-6 Full Unified test data seeded successfully.';
END $$;
