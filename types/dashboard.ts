// =============================================================================
// KBP ENERGY PRIVATE LIMITED — STAGE 3 TYPE DEFINITIONS
// =============================================================================

export type ExpenseType =
  | "LABOUR_TRANSPORTATION"
  | "LABOUR_FOOD"
  | "LABOUR_ACCOMMODATION"
  | "OTHER";

export type ProjectStatus = "ONGOING" | "COMPLETED" | "PENDING" | "ON_HOLD" | "CANCELLED";

export interface CompanySettings {
  id: string;
  company_name: string;
  registered_address: string;
  cin?: string;
  incorporation_date?: string;
  phone?: string;
  email?: string;
  gst_number?: string;
  pan_number?: string;
  invoice_prefix?: string;
}

export interface CompanyMember {
  id: string;
  user_id: string;
  company_id: string;
  role: "admin" | "office";
  company_settings?: CompanySettings;
}

export interface Customer {
  id: string;
  company_id: string;
  name: string;
  company_name?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  gst_number?: string | null;
  notes?: string | null;
  deleted_at?: string | null;
}

export interface Project {
  id: string;
  company_id: string;
  name: string;
  customer_id?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  status: ProjectStatus;
  contract_amount: number;
  customer?: Customer | null;
  deleted_at?: string | null;
  created_at: string;
}

export interface Worker {
  id: string;
  company_id: string;
  name: string;
  phone?: string | null;
  worker_type: string;
  default_daily_rate: number;
  notes?: string | null;
  active: boolean;
  deleted_at?: string | null;
}

export type InvoiceStatus = "UNPAID" | "PARTIALLY_PAID" | "PAID" | "OVERDUE";

export interface Invoice {
  id: string;
  company_id: string;
  invoice_number: string;
  date: string;
  customer_id: string;
  project_id?: string | null;
  description?: string | null;
  subtotal: number;
  gst_amount: number;
  total_amount: number;
  due_date?: string | null;
  status?: InvoiceStatus;
  notes?: string | null;
  deleted_at?: string | null;
  customer?: Customer | null;
  project?: Project | null;
  paid_amount?: number;
  balance_due?: number;
  derived_status?: InvoiceStatus;
}

export interface Payment {
  id: string;
  company_id: string;
  date: string;
  invoice_id?: string | null;
  customer_id: string;
  project_id?: string | null;
  amount: number;
  payment_method: string;
  reference_number?: string | null;
  notes?: string | null;
  deleted_at?: string | null;
  invoice?: Invoice | null;
  customer?: Customer | null;
  project?: Project | null;
}

export interface Category {
  id: string;
  company_id: string;
  type: "MATERIAL" | "EXPENSE";
  name: string;
}

export interface Material {
  id: string;
  company_id: string;
  date: string;
  project_id: string;
  name: string;
  category_id?: string | null;
  quantity: number;
  unit: string;
  rate: number;
  supplier?: string | null;
  payment_status: "PAID" | "PENDING" | "PARTIALLY PAID";
  notes?: string | null;
  category?: Category | null;
  deleted_at?: string | null;
}

export interface LabourRecord {
  id: string;
  company_id: string;
  worker_id: string;
  project_id: string;
  date: string;
  days: number;
  daily_rate: number;
  advance_paid: number;
  notes?: string | null;
  worker?: Worker | null;
  deleted_at?: string | null;
}

export interface AttendanceRecord {
  id: string;
  company_id: string;
  worker_id: string;
  attendance_date: string;
  status: "Present" | "Absent" | "Half Day" | "Leave" | "Holiday";
  notes?: string | null;
  worker?: Worker | null;
  deleted_at?: string | null;
}

export interface SalaryRecord {
  id: string;
  company_id: string;
  employee_name: string;
  month: string;
  basic_salary: number;
  advance: number;
  other_deduction: number;
  bonus: number;
  payment_status: "PAID" | "PENDING";
  payment_date?: string | null;
  project_id?: string | null;
  notes?: string | null;
  deleted_at?: string | null;
}

export interface ExpenseRecord {
  id: string;
  company_id: string;
  date: string;
  category_id?: string | null;
  description: string;
  project_id?: string | null;
  amount: number;
  paid_by?: string | null;
  payment_method: string;
  expense_type: ExpenseType;
  notes?: string | null;
  category?: Category | null;
  deleted_at?: string | null;
}

// -----------------------------------------------------------------------------
// Calculated Breakdown Structures
// -----------------------------------------------------------------------------

export interface ProjectFinancials {
  projectId: string;
  contractAmount: number;
  invoiced: number;
  cashReceived: number;
  outstanding: number;
  materialCost: number;
  labourWageCost: number;
  labourAdvancePaid: number;
  labourBalanceDue: number;
  labourTransportation: number;
  labourFood: number;
  labourAccommodation: number;
  allocatedSalaryCost: number;
  otherProjectExpenses: number;
  totalProjectCost: number;
  estimatedProjectProfit: number;
  profitMarginPercentage: number;
}

export interface ProjectWithFinancials extends Project {
  financials: ProjectFinancials;
  invoices: Invoice[];
  payments: Payment[];
  materials: Material[];
  labourRecords: LabourRecord[];
  expenses: ExpenseRecord[];
  salaries: SalaryRecord[];
}

export interface CombinedProjectsFinancials {
  totalContractValue: number;
  totalInvoiced: number;
  totalCashReceived: number;
  totalOutstanding: number;
  totalMaterialCost: number;
  totalLabourWageCost: number;
  totalLabourAdvancePaid: number;
  totalLabourTransportation: number;
  totalLabourFood: number;
  totalLabourAccommodation: number;
  totalAllocatedSalaryCost: number;
  totalOtherProjectExpenses: number;
  totalProjectCost: number;
  combinedEstimatedProjectProfit: number;
  averageProfitMarginPercentage: number;
  projectCount: number;
}

export interface CompanyCostsFinancials {
  companySalaries: number;
  generalTransportation: number;
  generalFood: number;
  generalAccommodation: number;
  otherGeneralExpenses: number;
  totalCompanyCosts: number;
  salaryRecords: SalaryRecord[];
  generalExpenseRecords: ExpenseRecord[];
}

export interface AttendanceSummary {
  totalRecords: number;
  presentCount: number;
  absentCount: number;
  halfDayCount: number;
  leaveCount: number;
  holidayCount: number;
  todayPresentCount: number;
  todayAbsentCount: number;
}

export interface RecentActivityItem {
  id: string;
  type: "INVOICE" | "PAYMENT" | "MATERIAL" | "LABOUR" | "EXPENSE" | "SALARY";
  date: string;
  title: string;
  subtitle: string;
  amount: number;
  badgeText: string;
  badgeVariant: "blue" | "green" | "amber" | "purple" | "slate";
}

export interface DashboardData {
  companySettings: CompanySettings | null;
  currentUser: {
    id: string;
    email: string;
    role: "admin" | "office";
  };
  projects: ProjectWithFinancials[];
  combined: CombinedProjectsFinancials;
  companyCosts: CompanyCostsFinancials;
  attendanceSummary: AttendanceSummary;
  recentActivities: RecentActivityItem[];
}
