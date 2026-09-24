-- =============================================================================
-- KBP ENERGY PRIVATE LIMITED — STAGE 4 TEST DATA SEED
-- Controlled development seed for testing Customers, Projects, Workers & Attendance
-- All test records are strictly marked with [TEST] prefix.
-- =============================================================================

DO $$
DECLARE
  v_company_id UUID;
  v_cust_1 UUID := '11111111-1111-1111-1111-111111111101';
  v_cust_2 UUID := '11111111-1111-1111-1111-111111111102';
  v_cust_3 UUID := '11111111-1111-1111-1111-111111111103';
  v_proj_1 UUID := '22222222-2222-2222-2222-222222222201';
  v_proj_2 UUID := '22222222-2222-2222-2222-222222222202';
  v_proj_3 UUID := '22222222-2222-2222-2222-222222222203';
  v_work_1 UUID := '33333333-3333-3333-3333-333333333301';
  v_work_2 UUID := '33333333-3333-3333-3333-333333333302';
  v_work_3 UUID := '33333333-3333-3333-3333-333333333303';
  v_work_4 UUID := '33333333-3333-3333-3333-333333333304';
  v_work_5 UUID := '33333333-3333-3333-3333-333333333305';
BEGIN
  -- Get default KBP Energy company ID
  SELECT id INTO v_company_id FROM company_settings LIMIT 1;
  IF v_company_id IS NULL THEN
    v_company_id := '00000000-0000-0000-0000-000000000001';
  END IF;

  -- 1. SEED TEST CUSTOMERS
  INSERT INTO customers (id, company_id, name, company_name, phone, email, address, gst_number, notes)
  VALUES
    (v_cust_1, v_company_id, '[TEST] Rajesh Sharma', '[TEST] Odisha Solar Infrastructure Ltd', '+91 98765 43210', 'contact@odishasolar.test', 'Chandrasekharpur, Bhubaneswar, Odisha', '21AAAAA0000A1Z5', 'Commercial client for ground-mount installation'),
    (v_cust_2, v_company_id, '[TEST] Anita Patnaik', '[TEST] Eastern Green Energies Pvt Ltd', '+91 94370 12345', 'anita@easterngreen.test', 'Infocity, Patia, Bhubaneswar, Odisha', '21BBBBB0000B1Z6', 'Industrial rooftop solar development'),
    (v_cust_3, v_company_id, '[TEST] Subrat Jena', '[TEST] Utkal Civil & Electricals', '+91 99371 98765', 'subrat@utkalcivil.test', 'Rasulgarh Industrial Area, Bhubaneswar', NULL, 'Sub-contractor partner for civil cabling')
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    company_name = EXCLUDED.company_name,
    phone = EXCLUDED.phone,
    email = EXCLUDED.email,
    address = EXCLUDED.address,
    gst_number = EXCLUDED.gst_number,
    notes = EXCLUDED.notes,
    deleted_at = NULL;

  -- 2. SEED TEST PROJECTS
  INSERT INTO projects (id, company_id, name, customer_id, start_date, end_date, status, contract_amount)
  VALUES
    (v_proj_1, v_company_id, '[TEST] Solar Rooftop 150kW — Infocity Site', v_cust_2, '2026-08-01', '2026-11-30', 'ONGOING', 1250000.00),
    (v_proj_2, v_company_id, '[TEST] Ground-Mount Solar Plant 500kW — Khordha', v_cust_1, '2026-07-15', '2026-12-31', 'ONGOING', 3800000.00),
    (v_proj_3, v_company_id, '[TEST] Substation & HT Cabling Work', v_cust_3, '2026-09-01', '2026-10-15', 'PENDING', 450000.00)
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    customer_id = EXCLUDED.customer_id,
    start_date = EXCLUDED.start_date,
    end_date = EXCLUDED.end_date,
    status = EXCLUDED.status,
    contract_amount = EXCLUDED.contract_amount,
    deleted_at = NULL;

  -- 3. SEED TEST WORKERS (Physical labourers / technicians)
  INSERT INTO workers (id, company_id, name, phone, worker_type, default_daily_rate, notes, active)
  VALUES
    (v_work_1, v_company_id, '[TEST] Ramesh Kumar', '+91 91234 56780', 'Labourer', 450.00, 'Civil excavation & mounting team', true),
    (v_work_2, v_company_id, '[TEST] Suresh Mohanty', '+91 91234 56781', 'Skilled Worker', 650.00, 'Solar panel string wiring technician', true),
    (v_work_3, v_company_id, '[TEST] Manoj Nayak', '+91 91234 56782', 'Supervisor', 900.00, 'Site supervisor & attendance recorder', true),
    (v_work_4, v_company_id, '[TEST] Bijay Sahu', '+91 91234 56783', 'Labourer', 450.00, 'Structure assembly & transport', true),
    (v_work_5, v_company_id, '[TEST] Deepak Barik', '+91 91234 56784', 'Skilled Worker', 700.00, 'Inverter installation & testing', true)
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    phone = EXCLUDED.phone,
    worker_type = EXCLUDED.worker_type,
    default_daily_rate = EXCLUDED.default_daily_rate,
    notes = EXCLUDED.notes,
    active = EXCLUDED.active,
    deleted_at = NULL;

  -- 4. SEED TEST ATTENDANCE (Recent 5 consecutive dates)
  INSERT INTO attendance (company_id, worker_id, attendance_date, status, notes)
  VALUES
    -- Date: 2026-09-19
    (v_company_id, v_work_1, '2026-09-19', 'Present', 'Infocity site'),
    (v_company_id, v_work_2, '2026-09-19', 'Present', 'Infocity site'),
    (v_company_id, v_work_3, '2026-09-19', 'Present', 'Site supervision'),
    (v_company_id, v_work_4, '2026-09-19', 'Absent', 'Personal leave'),
    (v_company_id, v_work_5, '2026-09-19', 'Present', 'Electrical testing'),

    -- Date: 2026-09-20
    (v_company_id, v_work_1, '2026-09-20', 'Present', 'Khordha site foundation'),
    (v_company_id, v_work_2, '2026-09-20', 'Present', 'Wiring'),
    (v_company_id, v_work_3, '2026-09-20', 'Present', 'Site supervision'),
    (v_company_id, v_work_4, '2026-09-20', 'Present', 'Transport unloading'),
    (v_company_id, v_work_5, '2026-09-20', 'Half Day', 'Left after lunch for material pickup'),

    -- Date: 2026-09-21
    (v_company_id, v_work_1, '2026-09-21', 'Present', 'Structure mounting'),
    (v_company_id, v_work_2, '2026-09-21', 'Absent', 'Sick'),
    (v_company_id, v_work_3, '2026-09-21', 'Present', 'Supervision'),
    (v_company_id, v_work_4, '2026-09-21', 'Present', 'Site labour'),
    (v_company_id, v_work_5, '2026-09-21', 'Present', 'Testing'),

    -- Date: 2026-09-22
    (v_company_id, v_work_1, '2026-09-22', 'Present', 'Full day'),
    (v_company_id, v_work_2, '2026-09-22', 'Present', 'Full day'),
    (v_company_id, v_work_3, '2026-09-22', 'Present', 'Full day'),
    (v_company_id, v_work_4, '2026-09-22', 'Present', 'Full day'),
    (v_company_id, v_work_5, '2026-09-22', 'Present', 'Full day'),

    -- Date: 2026-09-23
    (v_company_id, v_work_1, '2026-09-23', 'Present', 'Full day'),
    (v_company_id, v_work_2, '2026-09-23', 'Present', 'Full day'),
    (v_company_id, v_work_3, '2026-09-23', 'Present', 'Full day'),
    (v_company_id, v_work_4, '2026-09-23', 'Absent', 'Unannounced absence'),
    (v_company_id, v_work_5, '2026-09-23', 'Present', 'Full day')
  ON CONFLICT (company_id, worker_id, attendance_date) DO UPDATE SET
    status = EXCLUDED.status,
    notes = EXCLUDED.notes,
    deleted_at = NULL;

END $$;
