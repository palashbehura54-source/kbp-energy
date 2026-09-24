-- =============================================================================
-- KBP ENERGY PRIVATE LIMITED — COMPLETE TEST DATA CLEANUP SCRIPT
-- File: supabase/seed/cleanup_stage5_full_test_data.sql
-- 
-- DESCRIPTION:
-- Safely and cleanly removes all [TEST] seeded records across all modules:
--   - Materials (Deterministic IDs + [TEST] name)
--   - Labour Records (Deterministic IDs + [TEST] notes)
--   - Expenses (Deterministic IDs + [TEST] description)
--   - Salaries (Deterministic IDs + [TEST] employee_name)
--   - Attendance (Deterministic Worker IDs + [TEST] notes)
--   - Workers (Deterministic IDs + [TEST] name)
--   - Projects (Deterministic IDs + [TEST] name)
--   - Customers (Deterministic IDs + [TEST] name)
--
-- STRICT SAFETY GUARANTEES:
-- - Explicitly targets Company ID: '00000000-0000-0000-0000-000000000001'.
-- - NEVER deletes company_settings, company_members, auth users, or real data.
-- - Idempotent: can be safely executed multiple times.
-- =============================================================================

DO $$
DECLARE
  v_company_id UUID := '00000000-0000-0000-0000-000000000001';

  -- Deterministic Customer IDs
  v_cust_ids UUID[] := ARRAY[
    '11111111-1111-1111-1111-111111111101'::UUID,
    '11111111-1111-1111-1111-111111111102'::UUID
  ];

  -- Deterministic Project IDs
  v_proj_ids UUID[] := ARRAY[
    '22222222-2222-2222-2222-222222222201'::UUID,
    '22222222-2222-2222-2222-222222222202'::UUID,
    '22222222-2222-2222-2222-222222222203'::UUID
  ];

  -- Deterministic Worker IDs
  v_work_ids UUID[] := ARRAY[
    '33333333-3333-3333-3333-333333333301'::UUID,
    '33333333-3333-3333-3333-333333333302'::UUID,
    '33333333-3333-3333-3333-333333333303'::UUID,
    '33333333-3333-3333-3333-333333333304'::UUID,
    '33333333-3333-3333-3333-333333333305'::UUID
  ];

  -- Deterministic Material IDs
  v_mat_ids UUID[] := ARRAY[
    '44444444-4444-4444-4444-444444444401'::UUID,
    '44444444-4444-4444-4444-444444444402'::UUID,
    '44444444-4444-4444-4444-444444444403'::UUID
  ];

  -- Deterministic Labour IDs
  v_lab_ids UUID[] := ARRAY[
    '55555555-5555-5555-5555-555555555501'::UUID,
    '55555555-5555-5555-5555-555555555502'::UUID,
    '55555555-5555-5555-5555-555555555503'::UUID,
    '55555555-5555-5555-5555-555555555504'::UUID
  ];

  -- Deterministic Expense IDs
  v_exp_ids UUID[] := ARRAY[
    '66666666-6666-6666-6666-666666666601'::UUID,
    '66666666-6666-6666-6666-666666666602'::UUID,
    '66666666-6666-6666-6666-666666666603'::UUID,
    '66666666-6666-6666-6666-666666666604'::UUID,
    '66666666-6666-6666-6666-666666666605'::UUID,
    '66666666-6666-6666-6666-666666666611'::UUID,
    '66666666-6666-6666-6666-666666666612'::UUID,
    '66666666-6666-6666-6666-666666666613'::UUID,
    '66666666-6666-6666-6666-666666666614'::UUID
  ];

  -- Deterministic Salary IDs
  v_sal_ids UUID[] := ARRAY[
    '77777777-7777-7777-7777-777777777701'::UUID,
    '77777777-7777-7777-7777-777777777711'::UUID,
    '77777777-7777-7777-7777-777777777712'::UUID
  ];

BEGIN
  -- 1. Delete [TEST] Materials
  DELETE FROM public.materials
  WHERE company_id = v_company_id
    AND (id = ANY(v_mat_ids) OR name LIKE '[TEST]%');

  -- 2. Delete [TEST] Labour Records
  DELETE FROM public.labour
  WHERE company_id = v_company_id
    AND (id = ANY(v_lab_ids) OR notes LIKE '[TEST]%');

  -- 3. Delete [TEST] Expenses (Project Direct + Company Overheads)
  DELETE FROM public.expenses
  WHERE company_id = v_company_id
    AND (id = ANY(v_exp_ids) OR description LIKE '[TEST]%');

  -- 4. Delete [TEST] Salaries (Project Allocated + Company Level)
  DELETE FROM public.salaries
  WHERE company_id = v_company_id
    AND (id = ANY(v_sal_ids) OR employee_name LIKE '[TEST]%');

  -- 5. Delete [TEST] Attendance Records
  DELETE FROM public.attendance
  WHERE company_id = v_company_id
    AND (worker_id = ANY(v_work_ids) OR notes LIKE '[TEST]%');

  -- 6. Delete [TEST] Workers
  DELETE FROM public.workers
  WHERE company_id = v_company_id
    AND (id = ANY(v_work_ids) OR name LIKE '[TEST]%');

  -- 7. Delete [TEST] Projects
  DELETE FROM public.projects
  WHERE company_id = v_company_id
    AND (id = ANY(v_proj_ids) OR name LIKE '[TEST]%');

  -- 8. Delete [TEST] Customers
  DELETE FROM public.customers
  WHERE company_id = v_company_id
    AND (id = ANY(v_cust_ids) OR name LIKE '[TEST]%');

END $$;
