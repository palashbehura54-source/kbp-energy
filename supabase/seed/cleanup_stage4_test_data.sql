-- =============================================================================
-- KBP ENERGY PRIVATE LIMITED — STAGE 4 TEST DATA CLEANUP SCRIPT
-- Safely removes ONLY test records marked with [TEST] or matching deterministic test UUIDs.
-- Real company settings, genuine users, and non-test business data are never touched.
-- =============================================================================

DO $$
DECLARE
  v_test_worker_ids UUID[] := ARRAY[
    '33333333-3333-3333-3333-333333333301'::UUID,
    '33333333-3333-3333-3333-333333333302'::UUID,
    '33333333-3333-3333-3333-333333333303'::UUID,
    '33333333-3333-3333-3333-333333333304'::UUID,
    '33333333-3333-3333-3333-333333333305'::UUID
  ];
  v_test_project_ids UUID[] := ARRAY[
    '22222222-2222-2222-2222-222222222201'::UUID,
    '22222222-2222-2222-2222-222222222202'::UUID,
    '22222222-2222-2222-2222-222222222203'::UUID
  ];
  v_test_customer_ids UUID[] := ARRAY[
    '11111111-1111-1111-1111-111111111101'::UUID,
    '11111111-1111-1111-1111-111111111102'::UUID,
    '11111111-1111-1111-1111-111111111103'::UUID
  ];
BEGIN
  -- 1. Remove attendance logs for test workers or containing [TEST]
  DELETE FROM attendance
  WHERE worker_id = ANY(v_test_worker_ids)
     OR worker_id IN (SELECT id FROM workers WHERE name LIKE '[TEST]%');

  -- 2. Remove test labour & materials (if any were linked)
  DELETE FROM labour WHERE project_id = ANY(v_test_project_ids) OR worker_id = ANY(v_test_worker_ids);
  DELETE FROM materials WHERE project_id = ANY(v_test_project_ids);
  DELETE FROM expenses WHERE project_id = ANY(v_test_project_ids);
  DELETE FROM invoices WHERE project_id = ANY(v_test_project_ids);

  -- 3. Remove test projects
  DELETE FROM projects
  WHERE id = ANY(v_test_project_ids)
     OR name LIKE '[TEST]%';

  -- 4. Remove test workers
  DELETE FROM workers
  WHERE id = ANY(v_test_worker_ids)
     OR name LIKE '[TEST]%';

  -- 5. Remove test customers
  DELETE FROM customers
  WHERE id = ANY(v_test_customer_ids)
     OR name LIKE '[TEST]%'
     OR company_name LIKE '[TEST]%';

  RAISE NOTICE 'Stage 4 [TEST] records cleaned up safely.';
END $$;
