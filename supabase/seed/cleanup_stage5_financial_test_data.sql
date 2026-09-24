-- =============================================================================
-- KBP ENERGY PRIVATE LIMITED — STAGE 5 TEST DATA CLEANUP SCRIPT
-- Safely removes all [TEST] prefixed financial rows created for Stage 5 testing
-- =============================================================================

DO $$
DECLARE
    target_company_id UUID;
BEGIN
    SELECT id INTO target_company_id FROM public.companies LIMIT 1;

    IF target_company_id IS NOT NULL THEN
        DELETE FROM public.materials WHERE company_id = target_company_id AND name LIKE '[TEST]%';
        DELETE FROM public.labour WHERE company_id = target_company_id AND notes LIKE '[TEST]%';
        DELETE FROM public.expenses WHERE company_id = target_company_id AND description LIKE '[TEST]%';
        DELETE FROM public.salaries WHERE company_id = target_company_id AND employee_name LIKE '[TEST]%';
        DELETE FROM public.workers WHERE company_id = target_company_id AND name LIKE '[TEST]%';
        DELETE FROM public.projects WHERE company_id = target_company_id AND name LIKE '[TEST]%';
    END IF;
END $$;
