-- =============================================================================
-- KBP ENERGY PRIVATE LIMITED — STAGE 5 FINANCIAL & COST SEED DATA
-- Safe, isolated financial test data with [TEST] prefix for Stage 5 verification
-- =============================================================================

DO $$
DECLARE
    target_company_id UUID;
    target_project_id UUID;
    target_worker_id UUID;
BEGIN
    -- 1. Locate company
    SELECT id INTO target_company_id FROM public.companies LIMIT 1;

    IF target_company_id IS NULL THEN
        RAISE EXCEPTION 'No company found to attach Stage 5 test financial data.';
    END IF;

    -- 2. Locate or create a test project
    SELECT id INTO target_project_id 
    FROM public.projects 
    WHERE company_id = target_company_id AND name LIKE '%[TEST]%' AND deleted_at IS NULL
    LIMIT 1;

    IF target_project_id IS NULL THEN
        INSERT INTO public.projects (company_id, name, status, contract_amount)
        VALUES (target_company_id, '[TEST] 100kW Rooftop Solar Installation', 'IN PROGRESS', 1500000)
        RETURNING id INTO target_project_id;
    END IF;

    -- 3. Locate or create a test worker
    SELECT id INTO target_worker_id 
    FROM public.workers 
    WHERE company_id = target_company_id AND name LIKE '%[TEST]%' AND deleted_at IS NULL
    LIMIT 1;

    IF target_worker_id IS NULL THEN
        INSERT INTO public.workers (company_id, name, worker_type, default_daily_rate, active)
        VALUES (target_company_id, '[TEST] Rajesh Sharma (Electrician)', 'Electrician', 700, true)
        RETURNING id INTO target_worker_id;
    END IF;

    -- -------------------------------------------------------------------------
    -- 4. Clean prior Stage 5 test entries to maintain idempotency
    -- -------------------------------------------------------------------------
    DELETE FROM public.materials WHERE company_id = target_company_id AND name LIKE '[TEST]%';
    DELETE FROM public.labour WHERE company_id = target_company_id AND notes LIKE '[TEST]%';
    DELETE FROM public.expenses WHERE company_id = target_company_id AND description LIKE '[TEST]%';
    DELETE FROM public.salaries WHERE company_id = target_company_id AND employee_name LIKE '[TEST]%';

    -- -------------------------------------------------------------------------
    -- 5. Insert Test Materials
    -- 10 units x ₹2,500 = ₹25,000
    -- -------------------------------------------------------------------------
    INSERT INTO public.materials (
        company_id, project_id, name, quantity, unit, rate, supplier, payment_status, date, notes
    ) VALUES (
        target_company_id,
        target_project_id,
        '[TEST] Solar DC Aluminium Cable 10sqmm',
        10,
        'Coils',
        2500,
        'Polycab Wires Ltd',
        'PENDING',
        CURRENT_DATE,
        '[TEST] Initial site material batch'
    );

    -- -------------------------------------------------------------------------
    -- 6. Insert Test Labour Record
    -- 10 days x ₹700 = ₹7,000 Gross Cost, ₹2,000 Advance Paid -> ₹5,000 Balance
    -- -------------------------------------------------------------------------
    INSERT INTO public.labour (
        company_id, worker_id, project_id, date, days, daily_rate, advance_paid, notes
    ) VALUES (
        target_company_id,
        target_worker_id,
        target_project_id,
        CURRENT_DATE,
        10,
        700,
        2000,
        '[TEST] Array mounting and inverter cabling'
    );

    -- -------------------------------------------------------------------------
    -- 7. Insert Project-Direct Support Costs (Project A)
    -- Food: ₹2,000, Transport: ₹3,000
    -- -------------------------------------------------------------------------
    INSERT INTO public.expenses (
        company_id, project_id, expense_type, description, amount, paid_by, payment_method, date, notes
    ) VALUES 
    (
        target_company_id,
        target_project_id,
        'LABOUR_FOOD',
        '[TEST] Site team lunch and hydration cans',
        2000,
        'Site Supervisor',
        'UPI / Online',
        CURRENT_DATE,
        '[TEST] Project Direct Food Cost'
    ),
    (
        target_company_id,
        target_project_id,
        'LABOUR_TRANSPORTATION',
        '[TEST] Worker pickup and tools van rental',
        3000,
        'Site Supervisor',
        'Cash',
        CURRENT_DATE,
        '[TEST] Project Direct Transport Cost'
    );

    -- -------------------------------------------------------------------------
    -- 8. Insert Company-Level General Overheads (project_id IS NULL)
    -- Food: ₹1,500, Transport: ₹2,500
    -- -------------------------------------------------------------------------
    INSERT INTO public.expenses (
        company_id, project_id, expense_type, description, amount, paid_by, payment_method, date, notes
    ) VALUES 
    (
        target_company_id,
        NULL,
        'LABOUR_FOOD',
        '[TEST] Head office pantry and team refreshments',
        1500,
        'Admin Manager',
        'UPI / Online',
        CURRENT_DATE,
        '[TEST] Company Overhead Food'
    ),
    (
        target_company_id,
        NULL,
        'LABOUR_TRANSPORTATION',
        '[TEST] Corporate office local courier & client meeting travel',
        2500,
        'Director',
        'Bank Transfer',
        CURRENT_DATE,
        '[TEST] Company Overhead Transport'
    );

    -- -------------------------------------------------------------------------
    -- 9. Insert Salaries (Project-Allocated vs Company-Level)
    -- -------------------------------------------------------------------------
    -- Project-allocated salary (Project Engineer assigned to Project A)
    INSERT INTO public.salaries (
        company_id, project_id, employee_name, month, basic_salary, bonus, advance, other_deduction, payment_status, notes
    ) VALUES (
        target_company_id,
        target_project_id,
        '[TEST] Amit Verma (Project Engineer)',
        TO_CHAR(CURRENT_DATE, 'YYYY-MM'),
        30000,
        2000,
        0,
        0,
        'PAID',
        '[TEST] Allocated to 100kW project'
    );

    -- Company-level staff salary (Head Office Accountant / Unallocated)
    INSERT INTO public.salaries (
        company_id, project_id, employee_name, month, basic_salary, bonus, advance, other_deduction, payment_status, notes
    ) VALUES (
        target_company_id,
        NULL,
        '[TEST] Sunita Patel (Accounts Officer)',
        TO_CHAR(CURRENT_DATE, 'YYYY-MM'),
        45000,
        0,
        5000,
        0,
        'PAID',
        '[TEST] Head office administrative salary'
    );

END $$;
