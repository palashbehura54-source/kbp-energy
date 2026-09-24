-- =============================================================================
-- KBP ENERGY PRIVATE LIMITED — COMPLETE STAGE 5 DEVELOPMENT SEED SCRIPT
-- File: supabase/seed/stage5_full_test_data.sql
-- 
-- DESCRIPTION:
-- ONE comprehensive, idempotent script that seeds the full Stage 4 & Stage 5
-- business test dataset:
--   - 2 [TEST] Customers
--   - 3 [TEST] Projects
--   - 5 [TEST] Workers
--   - 5 Days of Worker Attendance (25 presence records)
--   - [TEST] Materials (Quantities, Rates, Suppliers)
--   - [TEST] Labour Wage Records (Days, Daily Rates, Worker Advances)
--   - [TEST] Project-Direct Support Costs (Transportation, Food, Accommodation, Other)
--   - [TEST] Project-Allocated Staff Salary
--   - [TEST] Company-Level General Overheads (Transportation, Food, Accommodation, Other)
--   - [TEST] Company-Level Office Staff Salaries
--
-- STRICT SAFETY & IDEMPOTENCY:
-- - Targeted explicitly to KBP Energy Company ID: '00000000-0000-0000-0000-000000000001'.
-- - Uses deterministic UUIDs & ON CONFLICT (id) DO UPDATE for 100% idempotent re-runs.
-- - EVERY test entity and field is unmistakably marked with '[TEST]'.
-- - Real company records, company_settings, company_members, and auth users are untouched.
-- =============================================================================

-- 0. Ensure schema compatibility for Stage 5 fields
ALTER TABLE IF EXISTS expenses
ADD COLUMN IF NOT EXISTS expense_type TEXT NOT NULL DEFAULT 'OTHER'
CHECK (expense_type IN ('LABOUR_TRANSPORTATION', 'LABOUR_FOOD', 'LABOUR_ACCOMMODATION', 'OTHER'));

ALTER TABLE IF EXISTS salaries
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id) ON DELETE RESTRICT;

DO $$
DECLARE
  -- Fixed Company ID for KBP ENERGY PRIVATE LIMITED
  v_company_id UUID := '00000000-0000-0000-0000-000000000001';

  -- Deterministic UUIDs for Customers
  v_cust_1 UUID := '11111111-1111-1111-1111-111111111101';
  v_cust_2 UUID := '11111111-1111-1111-1111-111111111102';

  -- Deterministic UUIDs for Projects
  v_proj_1 UUID := '22222222-2222-2222-2222-222222222201';
  v_proj_2 UUID := '22222222-2222-2222-2222-222222222202';
  v_proj_3 UUID := '22222222-2222-2222-2222-222222222203';

  -- Deterministic UUIDs for Workers
  v_work_1 UUID := '33333333-3333-3333-3333-333333333301';
  v_work_2 UUID := '33333333-3333-3333-3333-333333333302';
  v_work_3 UUID := '33333333-3333-3333-3333-333333333303';
  v_work_4 UUID := '33333333-3333-3333-3333-333333333304';
  v_work_5 UUID := '33333333-3333-3333-3333-333333333305';

  -- Deterministic UUIDs for Materials
  v_mat_1 UUID := '44444444-4444-4444-4444-444444444401';
  v_mat_2 UUID := '44444444-4444-4444-4444-444444444402';
  v_mat_3 UUID := '44444444-4444-4444-4444-444444444403';

  -- Deterministic UUIDs for Labour Records
  v_lab_1 UUID := '55555555-5555-5555-5555-555555555501';
  v_lab_2 UUID := '55555555-5555-5555-5555-555555555502';
  v_lab_3 UUID := '55555555-5555-5555-5555-555555555503';
  v_lab_4 UUID := '55555555-5555-5555-5555-555555555504';

  -- Deterministic UUIDs for Expenses (Project Direct + Company Overheads)
  v_exp_p1_trans UUID := '66666666-6666-6666-6666-666666666601';
  v_exp_p1_food  UUID := '66666666-6666-6666-6666-666666666602';
  v_exp_p1_accom UUID := '66666666-6666-6666-6666-666666666603';
  v_exp_p1_other UUID := '66666666-6666-6666-6666-666666666604';
  v_exp_p2_trans UUID := '66666666-6666-6666-6666-666666666605';
  v_exp_c_trans  UUID := '66666666-6666-6666-6666-666666666611';
  v_exp_c_food   UUID := '66666666-6666-6666-6666-666666666612';
  v_exp_c_accom  UUID := '66666666-6666-6666-6666-666666666613';
  v_exp_c_other  UUID := '66666666-6666-6666-6666-666666666614';

  -- Deterministic UUIDs for Salaries
  v_sal_p1 UUID := '77777777-7777-7777-7777-777777777701';
  v_sal_c1 UUID := '77777777-7777-7777-7777-777777777711';
  v_sal_c2 UUID := '77777777-7777-7777-7777-777777777712';

BEGIN

  -- ---------------------------------------------------------------------------
  -- 1. SEED 2 [TEST] CUSTOMERS
  -- ---------------------------------------------------------------------------
  INSERT INTO public.customers (id, company_id, name, company_name, phone, email, address, gst_number, notes)
  VALUES
    (
      v_cust_1,
      v_company_id,
      '[TEST] Rajesh Sharma',
      '[TEST] Odisha Solar Infrastructure Ltd',
      '+91 98765 43210',
      'rajesh@odishasolar.test',
      'Chandrasekharpur, Bhubaneswar, Odisha',
      '21AAAAA0000A1Z5',
      '[TEST] Commercial client for ground-mount solar installation'
    ),
    (
      v_cust_2,
      v_company_id,
      '[TEST] Anita Patnaik',
      '[TEST] Eastern Green Energies Pvt Ltd',
      '+91 94370 12345',
      'anita@easterngreen.test',
      'Infocity, Patia, Bhubaneswar, Odisha',
      '21BBBBB0000B1Z6',
      '[TEST] Industrial rooftop solar client'
    )
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    company_name = EXCLUDED.company_name,
    phone = EXCLUDED.phone,
    email = EXCLUDED.email,
    address = EXCLUDED.address,
    gst_number = EXCLUDED.gst_number,
    notes = EXCLUDED.notes,
    deleted_at = NULL;

  -- ---------------------------------------------------------------------------
  -- 2. SEED 3 [TEST] PROJECTS
  -- ---------------------------------------------------------------------------
  INSERT INTO public.projects (id, company_id, name, customer_id, start_date, end_date, status, contract_amount)
  VALUES
    (
      v_proj_1,
      v_company_id,
      '[TEST] Solar Rooftop 150kW — Infocity Site',
      v_cust_2,
      '2026-08-01',
      '2026-11-30',
      'ONGOING',
      1250000.00
    ),
    (
      v_proj_2,
      v_company_id,
      '[TEST] Ground-Mount Solar Plant 500kW — Khordha',
      v_cust_1,
      '2026-07-15',
      '2026-12-31',
      'ONGOING',
      3800000.00
    ),
    (
      v_proj_3,
      v_company_id,
      '[TEST] Substation & HT Cabling Work',
      v_cust_1,
      '2026-09-01',
      '2026-10-15',
      'PENDING',
      450000.00
    )
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    customer_id = EXCLUDED.customer_id,
    start_date = EXCLUDED.start_date,
    end_date = EXCLUDED.end_date,
    status = EXCLUDED.status,
    contract_amount = EXCLUDED.contract_amount,
    deleted_at = NULL;

  -- ---------------------------------------------------------------------------
  -- 3. SEED 5 [TEST] WORKERS
  -- ---------------------------------------------------------------------------
  INSERT INTO public.workers (id, company_id, name, phone, worker_type, default_daily_rate, notes, active)
  VALUES
    (v_work_1, v_company_id, '[TEST] Ramesh Kumar', '+91 91234 56780', 'Labourer', 450.00, '[TEST] Civil excavation & structure mounting team', true),
    (v_work_2, v_company_id, '[TEST] Suresh Mohanty', '+91 91234 56781', 'Skilled Worker', 650.00, '[TEST] Solar panel string wiring technician', true),
    (v_work_3, v_company_id, '[TEST] Manoj Nayak', '+91 91234 56782', 'Supervisor', 900.00, '[TEST] Site supervisor & attendance recorder', true),
    (v_work_4, v_company_id, '[TEST] Bijay Sahu', '+91 91234 56783', 'Labourer', 450.00, '[TEST] Structure assembly & transport team', true),
    (v_work_5, v_company_id, '[TEST] Deepak Barik', '+91 91234 56784', 'Skilled Worker', 700.00, '[TEST] Inverter installation & HT testing', true)
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    phone = EXCLUDED.phone,
    worker_type = EXCLUDED.worker_type,
    default_daily_rate = EXCLUDED.default_daily_rate,
    notes = EXCLUDED.notes,
    active = EXCLUDED.active,
    deleted_at = NULL;

  -- ---------------------------------------------------------------------------
  -- 4. SEED 5 DAYS OF WORKER ATTENDANCE (25 presence entries)
  -- ---------------------------------------------------------------------------
  INSERT INTO public.attendance (company_id, worker_id, attendance_date, status, notes)
  VALUES
    -- Day 1: 2026-09-19
    (v_company_id, v_work_1, '2026-09-19', 'Present', '[TEST] Infocity site'),
    (v_company_id, v_work_2, '2026-09-19', 'Present', '[TEST] Infocity site'),
    (v_company_id, v_work_3, '2026-09-19', 'Present', '[TEST] Site supervision'),
    (v_company_id, v_work_4, '2026-09-19', 'Absent', '[TEST] Personal leave'),
    (v_company_id, v_work_5, '2026-09-19', 'Present', '[TEST] Electrical testing'),

    -- Day 2: 2026-09-20
    (v_company_id, v_work_1, '2026-09-20', 'Present', '[TEST] Khordha site foundation'),
    (v_company_id, v_work_2, '2026-09-20', 'Present', '[TEST] Wiring'),
    (v_company_id, v_work_3, '2026-09-20', 'Present', '[TEST] Site supervision'),
    (v_company_id, v_work_4, '2026-09-20', 'Present', '[TEST] Transport unloading'),
    (v_company_id, v_work_5, '2026-09-20', 'Half Day', '[TEST] Left after lunch for material pickup'),

    -- Day 3: 2026-09-21
    (v_company_id, v_work_1, '2026-09-21', 'Present', '[TEST] Structure mounting'),
    (v_company_id, v_work_2, '2026-09-21', 'Absent', '[TEST] Sick'),
    (v_company_id, v_work_3, '2026-09-21', 'Present', '[TEST] Supervision'),
    (v_company_id, v_work_4, '2026-09-21', 'Present', '[TEST] Site labour'),
    (v_company_id, v_work_5, '2026-09-21', 'Present', '[TEST] Testing'),

    -- Day 4: 2026-09-22
    (v_company_id, v_work_1, '2026-09-22', 'Present', '[TEST] Full day'),
    (v_company_id, v_work_2, '2026-09-22', 'Present', '[TEST] Full day'),
    (v_company_id, v_work_3, '2026-09-22', 'Present', '[TEST] Full day'),
    (v_company_id, v_work_4, '2026-09-22', 'Present', '[TEST] Full day'),
    (v_company_id, v_work_5, '2026-09-22', 'Present', '[TEST] Full day'),

    -- Day 5: 2026-09-23
    (v_company_id, v_work_1, '2026-09-23', 'Present', '[TEST] Full day'),
    (v_company_id, v_work_2, '2026-09-23', 'Present', '[TEST] Full day'),
    (v_company_id, v_work_3, '2026-09-23', 'Present', '[TEST] Full day'),
    (v_company_id, v_work_4, '2026-09-23', 'Absent', '[TEST] Unannounced absence'),
    (v_company_id, v_work_5, '2026-09-23', 'Present', '[TEST] Full day')
  ON CONFLICT (company_id, worker_id, attendance_date) DO UPDATE SET
    status = EXCLUDED.status,
    notes = EXCLUDED.notes,
    deleted_at = NULL;

  -- ---------------------------------------------------------------------------
  -- 5. SEED [TEST] MATERIALS
  -- Project 1 Materials = ₹215,000 (Cable ₹25k + Panels ₹190k)
  -- Project 2 Materials = ₹60,000 (Structure Channels)
  -- Total Materials = ₹275,000.00
  -- ---------------------------------------------------------------------------
  INSERT INTO public.materials (id, company_id, project_id, name, quantity, unit, rate, supplier, payment_status, date, notes)
  VALUES
    (
      v_mat_1,
      v_company_id,
      v_proj_1,
      '[TEST] Solar DC Aluminium Cable 10sqmm',
      10.000,
      'Coils',
      2500.00,
      '[TEST] Polycab Wires Ltd',
      'PAID',
      '2026-09-15',
      '[TEST] DC cabling from array to inverter'
    ),
    (
      v_mat_2,
      v_company_id,
      v_proj_1,
      '[TEST] 540W Mono PERC Solar Panels',
      20.000,
      'Nos',
      9500.00,
      '[TEST] Tata Power Solar',
      'PAID',
      '2026-09-16',
      '[TEST] High-efficiency tier 1 modules'
    ),
    (
      v_mat_3,
      v_company_id,
      v_proj_2,
      '[TEST] HDG Structure Channels 80x40',
      50.000,
      'Nos',
      1200.00,
      '[TEST] Utkal Steel Syndicate',
      'PENDING',
      '2026-09-18',
      '[TEST] Hot-dip galvanized ground mount purlins'
    )
  ON CONFLICT (id) DO UPDATE SET
    project_id = EXCLUDED.project_id,
    name = EXCLUDED.name,
    quantity = EXCLUDED.quantity,
    unit = EXCLUDED.unit,
    rate = EXCLUDED.rate,
    supplier = EXCLUDED.supplier,
    payment_status = EXCLUDED.payment_status,
    date = EXCLUDED.date,
    notes = EXCLUDED.notes,
    deleted_at = NULL;

  -- ---------------------------------------------------------------------------
  -- 6. SEED [TEST] LABOUR WAGE RECORDS & ADVANCES
  -- Project 1 Labour Wages = ₹18,200 (Gross), Advances = ₹3,500, Balance = ₹14,700
  -- Project 2 Labour Wages = ₹8,400 (Gross), Advances = ₹2,400, Balance = ₹6,000
  -- Total Gross Labour Cost = ₹26,600.00 | Total Advances = ₹5,900.00
  -- ---------------------------------------------------------------------------
  INSERT INTO public.labour (id, company_id, worker_id, project_id, date, days, daily_rate, advance_paid, notes)
  VALUES
    -- Project 1: Ramesh Kumar (10 days x ₹450 = ₹4,500 Gross, ₹1,500 Adv -> ₹3,000 Balance)
    (
      v_lab_1,
      v_company_id,
      v_work_1,
      v_proj_1,
      '2026-09-20',
      10.00,
      450.00,
      1500.00,
      '[TEST] Module mounting & civil support'
    ),
    -- Project 1: Suresh Mohanty (10 days x ₹650 = ₹6,500 Gross, ₹2,000 Adv -> ₹4,500 Balance)
    (
      v_lab_2,
      v_company_id,
      v_work_2,
      v_proj_1,
      '2026-09-20',
      10.00,
      650.00,
      2000.00,
      '[TEST] Array string wiring & crimping'
    ),
    -- Project 1: Manoj Nayak (8 days x ₹900 = ₹7,200 Gross, ₹0 Adv -> ₹7,200 Balance)
    (
      v_lab_3,
      v_company_id,
      v_work_3,
      v_proj_1,
      '2026-09-20',
      8.00,
      900.00,
      0.00,
      '[TEST] Site engineering supervision'
    ),
    -- Project 2: Deepak Barik (12 days x ₹700 = ₹8,400 Gross, ₹2,400 Adv -> ₹6,000 Balance)
    (
      v_lab_4,
      v_company_id,
      v_work_5,
      v_proj_2,
      '2026-09-22',
      12.00,
      700.00,
      2400.00,
      '[TEST] Khordha plant HT transformer cabling'
    )
  ON CONFLICT (id) DO UPDATE SET
    worker_id = EXCLUDED.worker_id,
    project_id = EXCLUDED.project_id,
    date = EXCLUDED.date,
    days = EXCLUDED.days,
    daily_rate = EXCLUDED.daily_rate,
    advance_paid = EXCLUDED.advance_paid,
    notes = EXCLUDED.notes,
    deleted_at = NULL;

  -- ---------------------------------------------------------------------------
  -- 7. SEED [TEST] EXPENSES (PROJECT-DIRECT vs COMPANY OVERHEADS)
  -- ---------------------------------------------------------------------------
  INSERT INTO public.expenses (id, company_id, project_id, expense_type, description, amount, paid_by, payment_method, date, notes)
  VALUES
    -- Project 1: Transportation (₹3,000)
    (
      v_exp_p1_trans,
      v_company_id,
      v_proj_1,
      'LABOUR_TRANSPORTATION',
      '[TEST] Site team daily pickup van & tools transport',
      3000.00,
      '[TEST] Site Supervisor',
      'Cash',
      '2026-09-18',
      '[TEST] Project Direct Transportation'
    ),
    -- Project 1: Food (₹2,000)
    (
      v_exp_p1_food,
      v_company_id,
      v_proj_1,
      'LABOUR_FOOD',
      '[TEST] Site worker lunch, drinking water & refreshments',
      2000.00,
      '[TEST] Site Supervisor',
      'UPI / Online',
      '2026-09-19',
      '[TEST] Project Direct Food'
    ),
    -- Project 1: Accommodation (₹4,500)
    (
      v_exp_p1_accom,
      v_company_id,
      v_proj_1,
      'LABOUR_ACCOMMODATION',
      '[TEST] Site technician room rental near Infocity',
      4500.00,
      '[TEST] Admin Manager',
      'Bank Transfer',
      '2026-09-15',
      '[TEST] Project Direct Accommodation'
    ),
    -- Project 1: Other Expense (₹1,500)
    (
      v_exp_p1_other,
      v_company_id,
      v_proj_1,
      'OTHER',
      '[TEST] Local hardware consumables & safety tape',
      1500.00,
      '[TEST] Site Engineer',
      'Cash',
      '2026-09-17',
      '[TEST] Project Direct Hardware Expense'
    ),
    -- Project 2: Transportation (₹5,000)
    (
      v_exp_p2_trans,
      v_company_id,
      v_proj_2,
      'LABOUR_TRANSPORTATION',
      '[TEST] Khordha site tractor & civil excavator fuel',
      5000.00,
      '[TEST] Site Supervisor',
      'Cash',
      '2026-09-20',
      '[TEST] Project Direct Fuel & Transport'
    ),
    -- Company Overhead: Transportation (₹2,500)
    (
      v_exp_c_trans,
      v_company_id,
      NULL,
      'LABOUR_TRANSPORTATION',
      '[TEST] Head office staff local courier & business travel',
      2500.00,
      '[TEST] Director',
      'Bank Transfer',
      '2026-09-21',
      '[TEST] Company Overhead Travel'
    ),
    -- Company Overhead: Food (₹1,500)
    (
      v_exp_c_food,
      v_company_id,
      NULL,
      'LABOUR_FOOD',
      '[TEST] Head office pantry supplies & tea refreshments',
      1500.00,
      '[TEST] Office Admin',
      'UPI / Online',
      '2026-09-20',
      '[TEST] Company Overhead Pantry'
    ),
    -- Company Overhead: Accommodation (₹6,000)
    (
      v_exp_c_accom,
      v_company_id,
      NULL,
      'LABOUR_ACCOMMODATION',
      '[TEST] Corporate guest house maintenance & utility',
      6000.00,
      '[TEST] Director',
      'Bank Transfer',
      '2026-09-01',
      '[TEST] Company Overhead Guest House'
    ),
    -- Company Overhead: Other Expense (₹3,500)
    (
      v_exp_c_other,
      v_company_id,
      NULL,
      'OTHER',
      '[TEST] Office broadband internet & stationery supplies',
      3500.00,
      '[TEST] Office Admin',
      'UPI / Online',
      '2026-09-05',
      '[TEST] Company Overhead Office Operations'
    )
  ON CONFLICT (id) DO UPDATE SET
    project_id = EXCLUDED.project_id,
    expense_type = EXCLUDED.expense_type,
    description = EXCLUDED.description,
    amount = EXCLUDED.amount,
    paid_by = EXCLUDED.paid_by,
    payment_method = EXCLUDED.payment_method,
    date = EXCLUDED.date,
    notes = EXCLUDED.notes,
    deleted_at = NULL;

  -- ---------------------------------------------------------------------------
  -- 8. SEED [TEST] SALARIES (PROJECT-ALLOCATED vs COMPANY-LEVEL)
  -- ---------------------------------------------------------------------------
  INSERT INTO public.salaries (id, company_id, project_id, employee_name, month, basic_salary, bonus, advance, other_deduction, payment_status, payment_date, notes)
  VALUES
    -- Project-Allocated Salary: Amit Verma (Basic 30k + Bonus 2k = ₹32,000) -> Project 1
    (
      v_sal_p1,
      v_company_id,
      v_proj_1,
      '[TEST] Amit Verma (Project Engineer)',
      '2026-09',
      30000.00,
      2000.00,
      0.00,
      0.00,
      'PAID',
      '2026-09-22',
      '[TEST] Dedicated project engineer allocated to 150kW Infocity site'
    ),
    -- Company Staff Salary: Sunita Patel (Basic 45k - Advance 5k = ₹40,000) -> Company Overhead
    (
      v_sal_c1,
      v_company_id,
      NULL,
      '[TEST] Sunita Patel (Accounts Officer)',
      '2026-09',
      45000.00,
      0.00,
      5000.00,
      0.00,
      'PAID',
      '2026-09-22',
      '[TEST] Head office accountant & compliance officer'
    ),
    -- Company Staff Salary: Prakash Behera (Basic 25k + Bonus 1k - Ded 500 = ₹25,500) -> Company Overhead
    (
      v_sal_c2,
      v_company_id,
      NULL,
      '[TEST] Prakash Behera (Office Admin)',
      '2026-09',
      25000.00,
      1000.00,
      0.00,
      500.00,
      'PAID',
      '2026-09-22',
      '[TEST] Head office administrative executive'
    )
  ON CONFLICT (id) DO UPDATE SET
    project_id = EXCLUDED.project_id,
    employee_name = EXCLUDED.employee_name,
    month = EXCLUDED.month,
    basic_salary = EXCLUDED.basic_salary,
    bonus = EXCLUDED.bonus,
    advance = EXCLUDED.advance,
    other_deduction = EXCLUDED.other_deduction,
    payment_status = EXCLUDED.payment_status,
    payment_date = EXCLUDED.payment_date,
    notes = EXCLUDED.notes,
    deleted_at = NULL;

END $$;

-- =============================================================================
-- VERIFICATION & EXPECTED TOTALS
--
-- 1. Project 1 ([TEST] Solar Rooftop 150kW — Infocity Site):
--    - Contract Amount: ₹1,250,000.00
--    - Materials Cost: ₹215,000.00 (₹25,000 + ₹190,000)
--    - Labour Wages: ₹18,200.00 (₹4,500 + ₹6,500 + ₹7,200)
--    - Labour Advance Disbursed: ₹3,500.00
--    - Labour Balance Due to Workers: ₹14,700.00
--    - Project Transportation: ₹3,000.00
--    - Project Food: ₹2,000.00
--    - Project Accommodation: ₹4,500.00
--    - Allocated Staff Salary: ₹32,000.00
--    - Other Project Expenses: ₹1,500.00
--    - TOTAL PROJECT 1 DIRECT COST = ₹276,200.00
--    - ESTIMATED PROJECT 1 PROFIT = ₹973,800.00 (Margin: 77.9%)
--
-- 2. Project 2 ([TEST] Ground-Mount Solar Plant 500kW — Khordha):
--    - Contract Amount: ₹3,800,000.00
--    - Materials Cost: ₹60,000.00
--    - Labour Wages: ₹8,400.00 (Advance: ₹2,400, Balance: ₹6,000)
--    - Project Transportation: ₹5,000.00
--    - TOTAL PROJECT 2 DIRECT COST = ₹73,400.00
--    - ESTIMATED PROJECT 2 PROFIT = ₹3,726,600.00 (Margin: 98.1%)
--
-- 3. Project 3 ([TEST] Substation & HT Cabling Work):
--    - Contract Amount: ₹450,000.00 | Total Cost: ₹0.00 | Profit: ₹450,000.00
--
-- 4. Combined Projects Total:
--    - Combined Contract Value: ₹5,500,000.00
--    - Combined Project Costs: ₹349,600.00 (₹276,200 + ₹73,400 + ₹0)
--    - Combined Estimated Profit: ₹5,150,400.00
--
-- 5. Company-Level Costs (Overheads — Segregated, project_id IS NULL):
--    - Company Staff Salaries: ₹65,500.00 (₹40,000 + ₹25,500)
--    - Company Transportation: ₹2,500.00
--    - Company Food: ₹1,500.00
--    - Company Accommodation: ₹6,000.00
--    - Company Other Expense: ₹3,500.00
--    - TOTAL COMPANY OVERHEADS = ₹79,000.00
-- =============================================================================
