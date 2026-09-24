-- =============================================================================
-- KBP ENERGY PRIVATE LIMITED — INITIAL DATABASE SCHEMA & SECURITY POLICIES
-- Migration: 001_initial_schema.sql
-- =============================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -----------------------------------------------------------------------------
-- 1. COMPANY SETTINGS (Single Tenant Record for KBP Energy)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS company_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name TEXT NOT NULL DEFAULT 'KBP ENERGY PRIVATE LIMITED',
  registered_address TEXT NOT NULL DEFAULT 'Plot No. 43, Rangabazar, Bhubaneswar, Khordha, Odisha – 751014, India',
  cin TEXT DEFAULT 'U74999OR2017PTC028012',
  incorporation_date DATE DEFAULT '2017-12-08',
  phone TEXT,
  email TEXT,
  gst_number TEXT,
  pan_number TEXT,
  logo_url TEXT,
  bank_name TEXT,
  bank_account_number TEXT,
  bank_ifsc TEXT,
  bank_branch TEXT,
  invoice_prefix TEXT DEFAULT 'KBP/',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Seed verified initial company profile record
INSERT INTO company_settings (
  id,
  company_name,
  registered_address,
  cin,
  incorporation_date,
  invoice_prefix
)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'KBP ENERGY PRIVATE LIMITED',
  'Plot No. 43, Rangabazar, Bhubaneswar, Khordha, Odisha – 751014, India',
  'U74999OR2017PTC028012',
  '2017-12-08',
  'KBP/'
)
ON CONFLICT (id) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 2. COMPANY MEMBERS (Authorized Portal Users)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS company_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES company_settings(id) ON DELETE RESTRICT,
  role TEXT NOT NULL DEFAULT 'office' CHECK (role IN ('admin', 'office')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_company_member UNIQUE (user_id, company_id)
);

-- Helper function to retrieve authenticated user's authorized company IDs
CREATE OR REPLACE FUNCTION get_auth_user_company_ids()
RETURNS SETOF UUID
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT company_id FROM company_members WHERE user_id = auth.uid();
$$;

-- -----------------------------------------------------------------------------
-- 3. CUSTOMERS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES company_settings(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  company_name TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  gst_number TEXT,
  notes TEXT,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 4. PROJECTS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES company_settings(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  customer_id UUID REFERENCES customers(id) ON DELETE RESTRICT,
  start_date DATE,
  end_date DATE,
  status TEXT NOT NULL DEFAULT 'ONGOING' CHECK (status IN ('ONGOING', 'COMPLETED', 'PENDING')),
  contract_amount NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (contract_amount >= 0),
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 5. WORKERS (Physical labourers & technicians - no auth account required)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS workers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES company_settings(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  phone TEXT,
  worker_type TEXT NOT NULL DEFAULT 'Labourer',
  default_daily_rate NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (default_daily_rate >= 0),
  notes TEXT,
  active BOOLEAN NOT NULL DEFAULT true,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 6. INVOICES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES company_settings(id) ON DELETE RESTRICT,
  invoice_number TEXT NOT NULL,
  date DATE NOT NULL,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  project_id UUID REFERENCES projects(id) ON DELETE RESTRICT,
  description TEXT,
  subtotal NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
  gst_amount NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (gst_amount >= 0),
  total_amount NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  due_date DATE,
  notes TEXT,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_company_invoice_number UNIQUE (company_id, invoice_number)
);

-- -----------------------------------------------------------------------------
-- 7. PAYMENTS (Linked to Invoices / Customers)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES company_settings(id) ON DELETE RESTRICT,
  date DATE NOT NULL,
  invoice_id UUID REFERENCES invoices(id) ON DELETE RESTRICT,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  amount NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
  payment_method TEXT NOT NULL DEFAULT 'Bank Transfer',
  reference_number TEXT,
  notes TEXT,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 8. CATEGORIES (Configurable Material & Expense Categories)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES company_settings(id) ON DELETE RESTRICT,
  type TEXT NOT NULL CHECK (type IN ('MATERIAL', 'EXPENSE')),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_company_category_type_name UNIQUE (company_id, type, name)
);

-- Seed basic initial default categories for KBP Energy
INSERT INTO categories (company_id, type, name) VALUES
  ('00000000-0000-0000-0000-000000000001', 'EXPENSE', 'Transport & Fuel'),
  ('00000000-0000-0000-0000-000000000001', 'EXPENSE', 'Site Equipment & Tools'),
  ('00000000-0000-0000-0000-000000000001', 'EXPENSE', 'Office & Administration'),
  ('00000000-0000-0000-0000-000000000001', 'EXPENSE', 'Food & Site Refreshments'),
  ('00000000-0000-0000-0000-000000000001', 'EXPENSE', 'Repair & Maintenance'),
  ('00000000-0000-0000-0000-000000000001', 'EXPENSE', 'Miscellaneous'),
  ('00000000-0000-0000-0000-000000000001', 'MATERIAL', 'Electrical & Wiring'),
  ('00000000-0000-0000-0000-000000000001', 'MATERIAL', 'Solar Panels & Mounting'),
  ('00000000-0000-0000-0000-000000000001', 'MATERIAL', 'Cables & Conduits'),
  ('00000000-0000-0000-0000-000000000001', 'MATERIAL', 'Switchgear & Panels'),
  ('00000000-0000-0000-0000-000000000001', 'MATERIAL', 'Civil & Hardware Supplies')
ON CONFLICT (company_id, type, name) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 9. MATERIALS (Cost Tracking per Project)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES company_settings(id) ON DELETE RESTRICT,
  date DATE NOT NULL,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  category_id UUID REFERENCES categories(id) ON DELETE RESTRICT,
  quantity NUMERIC(12, 3) NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit TEXT NOT NULL DEFAULT 'Nos',
  rate NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (rate >= 0),
  supplier TEXT,
  payment_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (payment_status IN ('PAID', 'PENDING', 'PARTIALLY PAID')),
  notes TEXT,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 10. LABOUR (Financial Labour Days & Daily Rates)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS labour (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES company_settings(id) ON DELETE RESTRICT,
  worker_id UUID NOT NULL REFERENCES workers(id) ON DELETE RESTRICT,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE RESTRICT,
  date DATE NOT NULL,
  days NUMERIC(6, 2) NOT NULL DEFAULT 1 CHECK (days > 0),
  daily_rate NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (daily_rate >= 0),
  advance_paid NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (advance_paid >= 0),
  notes TEXT,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 11. ATTENDANCE (Presence Tracking - Separate from Financial Labour Cost)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES company_settings(id) ON DELETE RESTRICT,
  worker_id UUID NOT NULL REFERENCES workers(id) ON DELETE RESTRICT,
  attendance_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'Present' CHECK (status IN ('Present', 'Absent', 'Half Day', 'Leave', 'Holiday')),
  notes TEXT,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_company_worker_attendance_date UNIQUE (company_id, worker_id, attendance_date)
);

-- -----------------------------------------------------------------------------
-- 12. SALARIES (Salaried Staff Monthly Records)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS salaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES company_settings(id) ON DELETE RESTRICT,
  project_id UUID REFERENCES projects(id) ON DELETE RESTRICT, -- NULL for general company staff, set for project-allocated salary
  employee_name TEXT NOT NULL,
  month TEXT NOT NULL, -- Format: YYYY-MM
  basic_salary NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (basic_salary >= 0),
  advance NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (advance >= 0),
  other_deduction NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (other_deduction >= 0),
  bonus NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (bonus >= 0),
  payment_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (payment_status IN ('PAID', 'PENDING')),
  payment_date DATE,
  notes TEXT,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 13. EXPENSES (Project-Specific & General Business Expenses)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES company_settings(id) ON DELETE RESTRICT,
  expense_type TEXT NOT NULL DEFAULT 'OTHER' CHECK (expense_type IN ('LABOUR_TRANSPORTATION', 'LABOUR_FOOD', 'LABOUR_ACCOMMODATION', 'OTHER')),
  date DATE NOT NULL,
  category_id UUID REFERENCES categories(id) ON DELETE RESTRICT,
  description TEXT NOT NULL,
  project_id UUID REFERENCES projects(id) ON DELETE RESTRICT, -- NULL for general company expenses
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  paid_by TEXT,
  payment_method TEXT NOT NULL DEFAULT 'Cash',
  notes TEXT,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 14. INDEXES (Optimized Query Performance)
-- -----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_company_members_user_id ON company_members(user_id);
CREATE INDEX IF NOT EXISTS idx_company_members_company_id ON company_members(company_id);
CREATE INDEX IF NOT EXISTS idx_customers_company_id ON customers(company_id);
CREATE INDEX IF NOT EXISTS idx_projects_company_id ON projects(company_id);
CREATE INDEX IF NOT EXISTS idx_projects_customer_id ON projects(customer_id);
CREATE INDEX IF NOT EXISTS idx_workers_company_id ON workers(company_id);
CREATE INDEX IF NOT EXISTS idx_invoices_company_id ON invoices(company_id);
CREATE INDEX IF NOT EXISTS idx_invoices_customer_id ON invoices(customer_id);
CREATE INDEX IF NOT EXISTS idx_invoices_project_id ON invoices(project_id);
CREATE INDEX IF NOT EXISTS idx_invoices_date ON invoices(date);
CREATE INDEX IF NOT EXISTS idx_payments_company_id ON payments(company_id);
CREATE INDEX IF NOT EXISTS idx_payments_invoice_id ON payments(invoice_id);
CREATE INDEX IF NOT EXISTS idx_payments_customer_id ON payments(customer_id);
CREATE INDEX IF NOT EXISTS idx_payments_date ON payments(date);
CREATE INDEX IF NOT EXISTS idx_materials_company_id ON materials(company_id);
CREATE INDEX IF NOT EXISTS idx_materials_project_id ON materials(project_id);
CREATE INDEX IF NOT EXISTS idx_labour_company_id ON labour(company_id);
CREATE INDEX IF NOT EXISTS idx_labour_worker_id ON labour(worker_id);
CREATE INDEX IF NOT EXISTS idx_labour_project_id ON labour(project_id);
CREATE INDEX IF NOT EXISTS idx_attendance_company_id ON attendance(company_id);
CREATE INDEX IF NOT EXISTS idx_attendance_worker_id ON attendance(worker_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(attendance_date);
CREATE INDEX IF NOT EXISTS idx_salaries_company_id ON salaries(company_id);
CREATE INDEX IF NOT EXISTS idx_salaries_month ON salaries(month);
CREATE INDEX IF NOT EXISTS idx_expenses_company_id ON expenses(company_id);
CREATE INDEX IF NOT EXISTS idx_expenses_project_id ON expenses(project_id);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);

-- -----------------------------------------------------------------------------
-- 15. ROW LEVEL SECURITY (RLS) POLICIES
-- -----------------------------------------------------------------------------
ALTER TABLE company_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE labour ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE salaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- company_settings: Members can view their company's settings
CREATE POLICY "Members can view company settings"
  ON company_settings FOR SELECT
  USING (id IN (SELECT get_auth_user_company_ids()));

-- company_settings: Admins can update their company settings
CREATE POLICY "Admins can update company settings"
  ON company_settings FOR UPDATE
  USING (id IN (
    SELECT company_id FROM company_members WHERE user_id = auth.uid() AND role = 'admin'
  ));

-- company_members: Users can view membership records for their company
CREATE POLICY "Users can view members of their company"
  ON company_members FOR SELECT
  USING (company_id IN (SELECT get_auth_user_company_ids()));

-- Standard Company Access Macro for Business Tables:
-- 1. Customers
CREATE POLICY "Company members can read customers" ON customers
  FOR SELECT USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can insert customers" ON customers
  FOR INSERT WITH CHECK (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can update customers" ON customers
  FOR UPDATE USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can delete customers" ON customers
  FOR DELETE USING (company_id IN (SELECT get_auth_user_company_ids()));

-- 2. Projects
CREATE POLICY "Company members can read projects" ON projects
  FOR SELECT USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can insert projects" ON projects
  FOR INSERT WITH CHECK (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can update projects" ON projects
  FOR UPDATE USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can delete projects" ON projects
  FOR DELETE USING (company_id IN (SELECT get_auth_user_company_ids()));

-- 3. Workers
CREATE POLICY "Company members can read workers" ON workers
  FOR SELECT USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can insert workers" ON workers
  FOR INSERT WITH CHECK (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can update workers" ON workers
  FOR UPDATE USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can delete workers" ON workers
  FOR DELETE USING (company_id IN (SELECT get_auth_user_company_ids()));

-- 4. Invoices
CREATE POLICY "Company members can read invoices" ON invoices
  FOR SELECT USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can insert invoices" ON invoices
  FOR INSERT WITH CHECK (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can update invoices" ON invoices
  FOR UPDATE USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can delete invoices" ON invoices
  FOR DELETE USING (company_id IN (SELECT get_auth_user_company_ids()));

-- 5. Payments
CREATE POLICY "Company members can read payments" ON payments
  FOR SELECT USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can insert payments" ON payments
  FOR INSERT WITH CHECK (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can update payments" ON payments
  FOR UPDATE USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can delete payments" ON payments
  FOR DELETE USING (company_id IN (SELECT get_auth_user_company_ids()));

-- 6. Categories
CREATE POLICY "Company members can read categories" ON categories
  FOR SELECT USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can insert categories" ON categories
  FOR INSERT WITH CHECK (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can update categories" ON categories
  FOR UPDATE USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can delete categories" ON categories
  FOR DELETE USING (company_id IN (SELECT get_auth_user_company_ids()));

-- 7. Materials
CREATE POLICY "Company members can read materials" ON materials
  FOR SELECT USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can insert materials" ON materials
  FOR INSERT WITH CHECK (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can update materials" ON materials
  FOR UPDATE USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can delete materials" ON materials
  FOR DELETE USING (company_id IN (SELECT get_auth_user_company_ids()));

-- 8. Labour
CREATE POLICY "Company members can read labour" ON labour
  FOR SELECT USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can insert labour" ON labour
  FOR INSERT WITH CHECK (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can update labour" ON labour
  FOR UPDATE USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can delete labour" ON labour
  FOR DELETE USING (company_id IN (SELECT get_auth_user_company_ids()));

-- 9. Attendance
CREATE POLICY "Company members can read attendance" ON attendance
  FOR SELECT USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can insert attendance" ON attendance
  FOR INSERT WITH CHECK (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can update attendance" ON attendance
  FOR UPDATE USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can delete attendance" ON attendance
  FOR DELETE USING (company_id IN (SELECT get_auth_user_company_ids()));

-- 10. Salaries
CREATE POLICY "Company members can read salaries" ON salaries
  FOR SELECT USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can insert salaries" ON salaries
  FOR INSERT WITH CHECK (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can update salaries" ON salaries
  FOR UPDATE USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can delete salaries" ON salaries
  FOR DELETE USING (company_id IN (SELECT get_auth_user_company_ids()));

-- 11. Expenses
CREATE POLICY "Company members can read expenses" ON expenses
  FOR SELECT USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can insert expenses" ON expenses
  FOR INSERT WITH CHECK (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can update expenses" ON expenses
  FOR UPDATE USING (company_id IN (SELECT get_auth_user_company_ids()));
CREATE POLICY "Company members can delete expenses" ON expenses
  FOR DELETE USING (company_id IN (SELECT get_auth_user_company_ids()));
