// =============================================================================
// KBP ENERGY PRIVATE LIMITED — MODULAR & PROJECT EXCEL EXPORT ENGINE
// Single source of truth for individual module exports & project workbooks
// =============================================================================

import { ExcelWorkbook } from "./builder";
import {
  calculateProjectFinancials,
  calculateInvoiceFinancials,
  calculateMaterialCost,
  calculateLabourWageCost,
  calculateLabourBalanceDue,
  calculateFinalSalary,
} from "../calculations";
import {
  Customer,
  Project,
  Worker,
  Invoice,
  Payment,
  Material,
  LabourRecord,
  AttendanceRecord,
  SalaryRecord,
  ExpenseRecord,
  Category,
} from "../../types/dashboard";

export interface ModuleExportContext {
  companyName: string;
  generatedDate: string;
  customers: Customer[];
  projects: Project[];
  workers: Worker[];
  invoices: Invoice[];
  payments: Payment[];
  materials: Material[];
  labourRecords: LabourRecord[];
  attendanceRecords: AttendanceRecord[];
  salaries: SalaryRecord[];
  expenses: ExpenseRecord[];
  categories: Category[];
}

export interface ExportFilterParams {
  projectId?: string;
  customerId?: string;
  workerId?: string;
  invoiceId?: string;
  status?: string;
  expenseType?: string;
  startDate?: string;
  endDate?: string;
  month?: string;
}

// -----------------------------------------------------------------------------
// Helper Lookup Functions
// -----------------------------------------------------------------------------
function createResolvers(ctx: ModuleExportContext) {
  const getCustomerObj = (id?: string | null) => ctx.customers.find((c) => c.id === id);
  const getCustomerName = (id?: string | null) => {
    if (!id) return "—";
    const c = getCustomerObj(id);
    return c ? (c.company_name ? `${c.name} (${c.company_name})` : c.name) : "—";
  };
  const getCustomerCompanyName = (id?: string | null) => {
    if (!id) return "—";
    const c = getCustomerObj(id);
    return c?.company_name || "—";
  };
  const getProjectObj = (id?: string | null) => ctx.projects.find((p) => p.id === id);
  const getProjectName = (id?: string | null) => {
    if (!id) return "Company General";
    const p = getProjectObj(id);
    return p ? p.name : "—";
  };
  const getWorkerObj = (id?: string | null) => ctx.workers.find((w) => w.id === id);
  const getWorkerName = (id?: string | null) => {
    if (!id) return "—";
    const w = getWorkerObj(id);
    return w ? w.name : "—";
  };
  const getCategoryName = (id?: string | null) => {
    if (!id) return "General Supplies";
    const cat = ctx.categories.find((c) => c.id === id);
    return cat ? cat.name : "General Supplies";
  };
  const getInvoiceNumber = (id?: string | null) => {
    if (!id) return "—";
    const inv = ctx.invoices.find((i) => i.id === id);
    return inv ? inv.invoice_number : "—";
  };

  return {
    getCustomerObj,
    getCustomerName,
    getCustomerCompanyName,
    getProjectObj,
    getProjectName,
    getWorkerObj,
    getWorkerName,
    getCategoryName,
    getInvoiceNumber,
  };
}

// =============================================================================
// 1. CUSTOMERS EXPORT (KBP_Customers_YYYY-MM-DD.xlsx)
// =============================================================================
export function generateCustomersExport(ctx: ModuleExportContext): Buffer {
  const wb = new ExcelWorkbook();
  const sheet = wb.addSheet("Customers", { freezeHeader: true, autoFilter: true });
  sheet.setColumnWidths([28, 28, 16, 25, 35, 18, 14, 18, 18, 18, 18, 25]);

  sheet.addRow([
    "Customer Name",
    "Company / Entity",
    "Phone Number",
    "Email Address",
    "Billing Address",
    "GSTIN / Tax ID",
    "Projects Count",
    "Total Contract Value",
    "Total Invoiced",
    "Total Paid",
    "Outstanding Balance",
    "Notes",
  ]);

  let totalContract = 0;
  let totalInvoiced = 0;
  let totalPaid = 0;
  let totalOutstanding = 0;

  for (const c of ctx.customers) {
    const custProjects = ctx.projects.filter((p) => p.customer_id === c.id);
    const custInvoices = ctx.invoices.filter((i) => i.customer_id === c.id);
    const custPayments = ctx.payments.filter((p) => p.customer_id === c.id);

    const contractSum = custProjects.reduce((sum, p) => sum + (Number(p.contract_amount) || 0), 0);
    const invoicedSum = custInvoices.reduce((sum, i) => sum + (Number(i.total_amount) || 0), 0);
    const paidSum = custPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const outstandingSum = Math.max(0, invoicedSum - paidSum);

    totalContract += contractSum;
    totalInvoiced += invoicedSum;
    totalPaid += paidSum;
    totalOutstanding += outstandingSum;

    sheet.addRow([
      c.name,
      c.company_name || "—",
      c.phone || "—",
      c.email || "—",
      c.address || "—",
      c.gst_number || "—",
      { v: custProjects.length, style: "integer" },
      { v: contractSum, style: "currency" },
      { v: invoicedSum, style: "currency" },
      { v: paidSum, style: "currency" },
      { v: outstandingSum, style: "currency" },
      c.notes || "—",
    ]);
  }

  sheet.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${ctx.customers.length} Customers`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: ctx.projects.length, style: "total_label" },
    { v: totalContract, style: "total_currency" },
    { v: totalInvoiced, style: "total_currency" },
    { v: totalPaid, style: "total_currency" },
    { v: totalOutstanding, style: "total_currency" },
    { v: "—", style: "total_label" },
  ]);

  return wb.toBuffer();
}

// =============================================================================
// 2. PROJECTS EXPORT (KBP_Projects_YYYY-MM-DD.xlsx)
// =============================================================================
export function generateProjectsExport(
  ctx: ModuleExportContext,
  filters?: ExportFilterParams
): Buffer {
  const { getCustomerName } = createResolvers(ctx);
  const wb = new ExcelWorkbook();
  const sheet = wb.addSheet("Projects", { freezeHeader: true, autoFilter: true });
  sheet.setColumnWidths([
    32, 28, 14, 14, 14, 18, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 18, 18, 14,
  ]);

  sheet.addRow([
    "Project Name",
    "Customer Name",
    "Status",
    "Start Date",
    "End Date",
    "Contract Amount",
    "Total Invoiced",
    "Cash Received",
    "Outstanding",
    "Materials Cost",
    "Labour Wages",
    "Transportation",
    "Food",
    "Accommodation",
    "Other Project Expenses",
    "Allocated Salary",
    "Total Project Cost",
    "Estimated Profit",
    "Profit Margin",
  ]);

  let filteredProjects = ctx.projects;
  if (filters?.customerId) {
    filteredProjects = filteredProjects.filter((p) => p.customer_id === filters.customerId);
  }
  if (filters?.status) {
    filteredProjects = filteredProjects.filter(
      (p) => p.status.toLowerCase() === filters.status?.toLowerCase()
    );
  }

  let sumContract = 0;
  let sumInvoiced = 0;
  let sumReceived = 0;
  let sumOutstanding = 0;
  let sumMaterials = 0;
  let sumLabour = 0;
  let sumTransport = 0;
  let sumFood = 0;
  let sumAccom = 0;
  let sumOther = 0;
  let sumSalary = 0;
  let sumTotalCost = 0;
  let sumProfit = 0;

  for (const p of filteredProjects) {
    const pInvoices = ctx.invoices.filter((i) => i.project_id === p.id);
    const pInvoiceIds = new Set(pInvoices.map((i) => i.id));
    const pPayments = ctx.payments.filter(
      (pay) => (pay.invoice_id && pInvoiceIds.has(pay.invoice_id)) || pay.project_id === p.id
    );
    const pMaterials = ctx.materials.filter((m) => m.project_id === p.id);
    const pLabour = ctx.labourRecords.filter((l) => l.project_id === p.id);
    const pExpenses = ctx.expenses.filter((e) => e.project_id === p.id);
    const pSalaries = ctx.salaries.filter((s) => s.project_id === p.id);

    const f = calculateProjectFinancials(
      p,
      pInvoices,
      pPayments,
      pMaterials,
      pLabour,
      pExpenses,
      pSalaries
    );

    sumContract += f.contractAmount;
    sumInvoiced += f.invoiced;
    sumReceived += f.cashReceived;
    sumOutstanding += f.outstanding;
    sumMaterials += f.materialCost;
    sumLabour += f.labourWageCost;
    sumTransport += f.labourTransportation;
    sumFood += f.labourFood;
    sumAccom += f.labourAccommodation;
    sumOther += f.otherProjectExpenses;
    sumSalary += f.allocatedSalaryCost;
    sumTotalCost += f.totalProjectCost;
    sumProfit += f.estimatedProjectProfit;

    sheet.addRow([
      p.name,
      getCustomerName(p.customer_id),
      p.status,
      p.start_date || "—",
      p.end_date || "—",
      { v: f.contractAmount, style: "currency" },
      { v: f.invoiced, style: "currency" },
      { v: f.cashReceived, style: "currency" },
      { v: f.outstanding, style: "currency" },
      { v: f.materialCost, style: "currency" },
      { v: f.labourWageCost, style: "currency" },
      { v: f.labourTransportation, style: "currency" },
      { v: f.labourFood, style: "currency" },
      { v: f.labourAccommodation, style: "currency" },
      { v: f.otherProjectExpenses, style: "currency" },
      { v: f.allocatedSalaryCost, style: "currency" },
      { v: f.totalProjectCost, style: "currency" },
      { v: f.estimatedProjectProfit, style: "currency" },
      { v: `${f.profitMarginPercentage}%`, style: "text" },
    ]);
  }

  const overallMargin =
    sumContract > 0 ? ((sumProfit / sumContract) * 100).toFixed(1) : "0.0";

  sheet.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${filteredProjects.length} Projects`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: sumContract, style: "total_currency" },
    { v: sumInvoiced, style: "total_currency" },
    { v: sumReceived, style: "total_currency" },
    { v: sumOutstanding, style: "total_currency" },
    { v: sumMaterials, style: "total_currency" },
    { v: sumLabour, style: "total_currency" },
    { v: sumTransport, style: "total_currency" },
    { v: sumFood, style: "total_currency" },
    { v: sumAccom, style: "total_currency" },
    { v: sumOther, style: "total_currency" },
    { v: sumSalary, style: "total_currency" },
    { v: sumTotalCost, style: "total_currency" },
    { v: sumProfit, style: "total_currency" },
    { v: `${overallMargin}%`, style: "total_label" },
  ]);

  return wb.toBuffer();
}

// =============================================================================
// 3. WORKERS EXPORT (KBP_Workers_YYYY-MM-DD.xlsx)
// =============================================================================
export function generateWorkersExport(ctx: ModuleExportContext): Buffer {
  const wb = new ExcelWorkbook();
  const sheet = wb.addSheet("Workers", { freezeHeader: true, autoFilter: true });
  sheet.setColumnWidths([25, 20, 16, 16, 14, 16, 18, 18, 18]);

  sheet.addRow([
    "Worker Name",
    "Role / Trade",
    "Phone Number",
    "Daily Wage Rate",
    "Status",
    "Attendance Days",
    "Total Wages Earned",
    "Total Advance Paid",
    "Net Balance Due",
  ]);

  let sumDays = 0;
  let sumEarned = 0;
  let sumAdvance = 0;
  let sumBalance = 0;

  for (const w of ctx.workers) {
    const workerAttendance = ctx.attendanceRecords.filter((a) => a.worker_id === w.id);
    const workerLabour = ctx.labourRecords.filter((l) => l.worker_id === w.id);

    const daysCount = workerAttendance.reduce((sum, a) => {
      if (a.status === "Present") return sum + 1;
      if (a.status === "Half Day") return sum + 0.5;
      return sum;
    }, 0);

    const earned = workerLabour.reduce((sum, l) => sum + calculateLabourWageCost(l), 0);
    const advance = workerLabour.reduce((sum, l) => sum + (Number(l.advance_paid) || 0), 0);
    const balance = earned - advance;

    sumDays += daysCount;
    sumEarned += earned;
    sumAdvance += advance;
    sumBalance += balance;

    sheet.addRow([
      w.name,
      w.worker_type || "Worker",
      w.phone || "—",
      { v: Number(w.default_daily_rate) || 0, style: "currency" },
      w.active ? "ACTIVE" : "INACTIVE",
      { v: daysCount, style: "decimal" },
      { v: earned, style: "currency" },
      { v: advance, style: "currency" },
      { v: balance, style: "currency" },
    ]);
  }

  sheet.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${ctx.workers.length} Workers`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: sumDays, style: "total_label" },
    { v: sumEarned, style: "total_currency" },
    { v: sumAdvance, style: "total_currency" },
    { v: sumBalance, style: "total_currency" },
  ]);

  return wb.toBuffer();
}

// =============================================================================
// 4. ATTENDANCE EXPORT (KBP_Attendance_YYYY-MM-DD.xlsx)
// =============================================================================
export function generateAttendanceExport(
  ctx: ModuleExportContext,
  filters?: ExportFilterParams
): Buffer {
  const { getWorkerName, getWorkerObj } = createResolvers(ctx);
  const wb = new ExcelWorkbook();
  const sheet = wb.addSheet("Attendance", { freezeHeader: true, autoFilter: true });
  sheet.setColumnWidths([16, 28, 16, 18, 18, 30]);

  sheet.addRow([
    "Attendance Date",
    "Worker Name",
    "Status",
    "Daily Wage Rate",
    "Earned Wage (INR)",
    "Notes",
  ]);

  let filtered = ctx.attendanceRecords;
  if (filters?.workerId) {
    filtered = filtered.filter((a) => a.worker_id === filters.workerId);
  }
  if (filters?.startDate) {
    filtered = filtered.filter((a) => a.attendance_date >= filters.startDate!);
  }
  if (filters?.endDate) {
    filtered = filtered.filter((a) => a.attendance_date <= filters.endDate!);
  }

  let totalWages = 0;

  for (const a of filtered) {
    const worker = getWorkerObj(a.worker_id);
    const dailyRate = Number(worker?.default_daily_rate) || 0;
    let multiplier = 0;
    if (a.status === "Present") multiplier = 1;
    if (a.status === "Half Day") multiplier = 0.5;

    const wage = multiplier * dailyRate;
    totalWages += wage;

    sheet.addRow([
      a.attendance_date,
      getWorkerName(a.worker_id),
      a.status,
      { v: dailyRate, style: "currency" },
      { v: wage, style: "currency" },
      a.notes || "—",
    ]);
  }

  sheet.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${filtered.length} Records`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: totalWages, style: "total_currency" },
    { v: "—", style: "total_label" },
  ]);

  return wb.toBuffer();
}

// =============================================================================
// 5. MATERIALS EXPORT (KBP_Materials_YYYY-MM-DD.xlsx)
// =============================================================================
export function generateMaterialsExport(
  ctx: ModuleExportContext,
  filters?: ExportFilterParams
): Buffer {
  const { getProjectName, getCategoryName } = createResolvers(ctx);
  const wb = new ExcelWorkbook();
  const sheet = wb.addSheet("Materials", { freezeHeader: true, autoFilter: true });
  sheet.setColumnWidths([14, 25, 20, 25, 12, 12, 16, 18, 22, 16, 25]);

  sheet.addRow([
    "Purchase Date",
    "Project Name",
    "Category",
    "Material Name",
    "Quantity",
    "Unit",
    "Unit Rate",
    "Calculated Cost",
    "Supplier",
    "Payment Status",
    "Notes",
  ]);

  let filtered = ctx.materials;
  if (filters?.projectId) {
    filtered = filtered.filter((m) => m.project_id === filters.projectId);
  }
  if (filters?.startDate) {
    filtered = filtered.filter((m) => m.date >= filters.startDate!);
  }
  if (filters?.endDate) {
    filtered = filtered.filter((m) => m.date <= filters.endDate!);
  }

  let totalCost = 0;
  let totalQty = 0;

  for (const m of filtered) {
    const qty = Number(m.quantity) || 0;
    const rate = Number(m.rate) || 0;
    const cost = calculateMaterialCost(m);

    totalQty += qty;
    totalCost += cost;

    sheet.addRow([
      m.date,
      getProjectName(m.project_id),
      getCategoryName(m.category_id),
      m.name,
      { v: qty, style: "decimal" },
      m.unit || "units",
      { v: rate, style: "currency" },
      { v: cost, style: "currency" },
      m.supplier || "—",
      m.payment_status || "PENDING",
      m.notes || "—",
    ]);
  }

  sheet.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${filtered.length} Items`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: totalQty, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: totalCost, style: "total_currency" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
  ]);

  return wb.toBuffer();
}

// =============================================================================
// 6. LABOUR WAGES EXPORT (KBP_Labour_Wages_YYYY-MM-DD.xlsx)
// =============================================================================
export function generateLabourExport(
  ctx: ModuleExportContext,
  filters?: ExportFilterParams
): Buffer {
  const { getProjectName, getWorkerName } = createResolvers(ctx);
  const wb = new ExcelWorkbook();
  const sheet = wb.addSheet("Labour Wages", { freezeHeader: true, autoFilter: true });
  sheet.setColumnWidths([14, 25, 22, 14, 16, 18, 16, 18, 25]);

  sheet.addRow([
    "Date",
    "Project Name",
    "Worker Name",
    "Days Worked",
    "Daily Rate",
    "Gross Labour Cost",
    "Advance Paid",
    "Balance Due",
    "Notes",
  ]);

  let filtered = ctx.labourRecords;
  if (filters?.projectId) {
    filtered = filtered.filter((l) => l.project_id === filters.projectId);
  }
  if (filters?.workerId) {
    filtered = filtered.filter((l) => l.worker_id === filters.workerId);
  }
  if (filters?.startDate) {
    filtered = filtered.filter((l) => l.date >= filters.startDate!);
  }
  if (filters?.endDate) {
    filtered = filtered.filter((l) => l.date <= filters.endDate!);
  }

  let totalGross = 0;
  let totalAdvance = 0;
  let totalBalance = 0;

  for (const l of filtered) {
    const days = Number(l.days) || 0;
    const rate = Number(l.daily_rate) || 0;
    const advance = Number(l.advance_paid) || 0;
    const gross = calculateLabourWageCost(l);
    const balance = calculateLabourBalanceDue(l);

    totalGross += gross;
    totalAdvance += advance;
    totalBalance += balance;

    sheet.addRow([
      l.date,
      getProjectName(l.project_id),
      getWorkerName(l.worker_id),
      { v: days, style: "decimal" },
      { v: rate, style: "currency" },
      { v: gross, style: "currency" },
      { v: advance, style: "currency" },
      { v: balance, style: "currency" },
      l.notes || "—",
    ]);
  }

  sheet.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${filtered.length} Records`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: totalGross, style: "total_currency" },
    { v: totalAdvance, style: "total_currency" },
    { v: totalBalance, style: "total_currency" },
    { v: "—", style: "total_label" },
  ]);

  return wb.toBuffer();
}

// =============================================================================
// 7. EXPENSES EXPORT (KBP_Expenses_YYYY-MM-DD.xlsx)
// =============================================================================
export function generateExpensesExport(
  ctx: ModuleExportContext,
  filters?: ExportFilterParams
): Buffer {
  const { getProjectName, getCategoryName } = createResolvers(ctx);
  const wb = new ExcelWorkbook();
  const sheet = wb.addSheet("Expenses", { freezeHeader: true, autoFilter: true });
  sheet.setColumnWidths([14, 20, 25, 20, 22, 28, 16, 16, 18, 25]);

  sheet.addRow([
    "Date",
    "Scope",
    "Project Name",
    "Expense Type",
    "Category",
    "Description",
    "Amount",
    "Payment Mode",
    "Paid By",
    "Notes",
  ]);

  let filtered = ctx.expenses;
  if (filters?.projectId === "company_overhead") {
    filtered = filtered.filter((e) => !e.project_id);
  } else if (filters?.projectId) {
    filtered = filtered.filter((e) => e.project_id === filters.projectId);
  }
  if (filters?.expenseType) {
    filtered = filtered.filter(
      (e) => (e.expense_type || "").toUpperCase() === filters.expenseType?.toUpperCase()
    );
  }
  if (filters?.startDate) {
    filtered = filtered.filter((e) => e.date >= filters.startDate!);
  }
  if (filters?.endDate) {
    filtered = filtered.filter((e) => e.date <= filters.endDate!);
  }

  let totalAmount = 0;

  for (const e of filtered) {
    const amt = Number(e.amount) || 0;
    totalAmount += amt;
    const isOverhead = !e.project_id;

    sheet.addRow([
      e.date,
      isOverhead ? "COMPANY OVERHEAD" : "PROJECT",
      isOverhead ? "Company General" : getProjectName(e.project_id),
      (e.expense_type || "OTHER").toUpperCase(),
      getCategoryName(e.category_id),
      e.description || "General Expense",
      { v: amt, style: "currency" },
      e.payment_method || "UPI",
      e.paid_by || "—",
      e.notes || "—",
    ]);
  }

  sheet.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${filtered.length} Expenses`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: totalAmount, style: "total_currency" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
  ]);

  return wb.toBuffer();
}

// =============================================================================
// 8. SALARIES EXPORT (KBP_Salaries_YYYY-MM-DD.xlsx)
// =============================================================================
export function generateSalariesExport(
  ctx: ModuleExportContext,
  filters?: ExportFilterParams
): Buffer {
  const { getProjectName } = createResolvers(ctx);
  const wb = new ExcelWorkbook();
  const sheet = wb.addSheet("Salaries", { freezeHeader: true, autoFilter: true });
  sheet.setColumnWidths([14, 22, 20, 25, 16, 14, 16, 16, 18, 14, 14, 25]);

  sheet.addRow([
    "Month",
    "Employee Name",
    "Scope",
    "Project Name",
    "Basic Salary",
    "Bonus",
    "Advance Deducted",
    "Other Deductions",
    "Net Final Salary",
    "Payment Date",
    "Status",
    "Notes",
  ]);

  let filtered = ctx.salaries;
  if (filters?.projectId === "company_overhead") {
    filtered = filtered.filter((s) => !s.project_id);
  } else if (filters?.projectId) {
    filtered = filtered.filter((s) => s.project_id === filters.projectId);
  }
  if (filters?.month) {
    filtered = filtered.filter((s) => s.month === filters.month);
  }

  let totalBasic = 0;
  let totalBonus = 0;
  let totalAdvance = 0;
  let totalDeduct = 0;
  let totalNet = 0;

  for (const s of filtered) {
    const basic = Number(s.basic_salary) || 0;
    const bonus = Number(s.bonus) || 0;
    const advance = Number(s.advance) || 0;
    const deductions = Number(s.other_deduction) || 0;
    const net = calculateFinalSalary(s);
    const isOverhead = !s.project_id;

    totalBasic += basic;
    totalBonus += bonus;
    totalAdvance += advance;
    totalDeduct += deductions;
    totalNet += net;

    sheet.addRow([
      s.month,
      s.employee_name,
      isOverhead ? "COMPANY OVERHEAD" : "PROJECT",
      isOverhead ? "Company General" : getProjectName(s.project_id),
      { v: basic, style: "currency" },
      { v: bonus, style: "currency" },
      { v: advance, style: "currency" },
      { v: deductions, style: "currency" },
      { v: net, style: "currency" },
      s.payment_date || "—",
      s.payment_status || "PAID",
      s.notes || "—",
    ]);
  }

  sheet.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${filtered.length} Salaries`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: totalBasic, style: "total_currency" },
    { v: totalBonus, style: "total_currency" },
    { v: totalAdvance, style: "total_currency" },
    { v: totalDeduct, style: "total_currency" },
    { v: totalNet, style: "total_currency" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
  ]);

  return wb.toBuffer();
}

// =============================================================================
// 9. INVOICES EXPORT (KBP_Invoices_YYYY-MM-DD.xlsx)
// =============================================================================
export function generateInvoicesExport(
  ctx: ModuleExportContext,
  filters?: ExportFilterParams
): Buffer {
  const { getCustomerName, getProjectName } = createResolvers(ctx);
  const wb = new ExcelWorkbook();
  const sheet = wb.addSheet("Invoices", { freezeHeader: true, autoFilter: true });
  sheet.setColumnWidths([18, 14, 14, 25, 25, 16, 14, 18, 16, 16, 14, 14, 25]);

  sheet.addRow([
    "Invoice Number",
    "Issue Date",
    "Due Date",
    "Customer Name",
    "Project Name",
    "Subtotal Amount",
    "Tax Amount (GST)",
    "Total Invoice Amount",
    "Paid Amount",
    "Balance Due",
    "Status",
    "Payment Count",
    "Notes",
  ]);

  let filtered = ctx.invoices;
  if (filters?.projectId) {
    filtered = filtered.filter((i) => i.project_id === filters.projectId);
  }
  if (filters?.customerId) {
    filtered = filtered.filter((i) => i.customer_id === filters.customerId);
  }
  if (filters?.startDate) {
    filtered = filtered.filter((i) => i.date >= filters.startDate!);
  }
  if (filters?.endDate) {
    filtered = filtered.filter((i) => i.date <= filters.endDate!);
  }

  let totalSubtotal = 0;
  let totalTax = 0;
  let totalAmount = 0;
  let totalPaid = 0;
  let totalBalance = 0;

  for (const inv of filtered) {
    const linkedPayments = ctx.payments.filter((p) => p.invoice_id === inv.id && !p.deleted_at);
    const { paidAmount, balanceDue, status } = calculateInvoiceFinancials(inv, linkedPayments);

    if (filters?.status && status.toLowerCase() !== filters.status.toLowerCase()) {
      continue;
    }

    const subtotal = Number(inv.subtotal) || 0;
    const tax = Number(inv.gst_amount) || 0;
    const total = Number(inv.total_amount) || 0;

    totalSubtotal += subtotal;
    totalTax += tax;
    totalAmount += total;
    totalPaid += paidAmount;
    totalBalance += balanceDue;

    sheet.addRow([
      inv.invoice_number,
      inv.date,
      inv.due_date || "—",
      getCustomerName(inv.customer_id),
      getProjectName(inv.project_id),
      { v: subtotal, style: "currency" },
      { v: tax, style: "currency" },
      { v: total, style: "currency" },
      { v: paidAmount, style: "currency" },
      { v: balanceDue, style: "currency" },
      status,
      { v: linkedPayments.length, style: "integer" },
      inv.notes || "—",
    ]);
  }

  sheet.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${filtered.length} Invoices`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: totalSubtotal, style: "total_currency" },
    { v: totalTax, style: "total_currency" },
    { v: totalAmount, style: "total_currency" },
    { v: totalPaid, style: "total_currency" },
    { v: totalBalance, style: "total_currency" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
  ]);

  return wb.toBuffer();
}

// =============================================================================
// 10. PAYMENTS EXPORT (KBP_Payments_YYYY-MM-DD.xlsx)
// =============================================================================
export function generatePaymentsExport(
  ctx: ModuleExportContext,
  filters?: ExportFilterParams
): Buffer {
  const { getCustomerName, getProjectName, getInvoiceNumber } = createResolvers(ctx);
  const wb = new ExcelWorkbook();
  const sheet = wb.addSheet("Payments", { freezeHeader: true, autoFilter: true });
  sheet.setColumnWidths([14, 25, 25, 18, 18, 16, 22, 25]);

  sheet.addRow([
    "Payment Date",
    "Customer Name",
    "Project Name",
    "Linked Invoice #",
    "Amount Paid",
    "Payment Method",
    "Reference / UTR",
    "Notes",
  ]);

  let filtered = ctx.payments;
  if (filters?.projectId) {
    filtered = filtered.filter((p) => p.project_id === filters.projectId);
  }
  if (filters?.customerId) {
    filtered = filtered.filter((p) => p.customer_id === filters.customerId);
  }
  if (filters?.invoiceId) {
    filtered = filtered.filter((p) => p.invoice_id === filters.invoiceId);
  }
  if (filters?.startDate) {
    filtered = filtered.filter((p) => p.date >= filters.startDate!);
  }
  if (filters?.endDate) {
    filtered = filtered.filter((p) => p.date <= filters.endDate!);
  }

  let totalAmount = 0;

  for (const pay of filtered) {
    const amt = Number(pay.amount) || 0;
    totalAmount += amt;

    sheet.addRow([
      pay.date,
      getCustomerName(pay.customer_id),
      getProjectName(pay.project_id),
      getInvoiceNumber(pay.invoice_id),
      { v: amt, style: "currency" },
      pay.payment_method || "BANK_TRANSFER",
      pay.reference_number || "—",
      pay.notes || "—",
    ]);
  }

  sheet.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${filtered.length} Payments`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: totalAmount, style: "total_currency" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
  ]);

  return wb.toBuffer();
}

// =============================================================================
// 11. PROJECT-SPECIFIC WORKBOOK EXPORT (8 SHEETS)
// =============================================================================
export function generateProjectDetailExport(
  projectId: string,
  ctx: ModuleExportContext
): Buffer {
  const { getCustomerName, getWorkerName, getCategoryName, getInvoiceNumber } =
    createResolvers(ctx);
  const project = ctx.projects.find((p) => p.id === projectId);

  if (!project) {
    throw new Error(`Project with ID ${projectId} not found.`);
  }

  const projInvoices = ctx.invoices.filter((inv) => inv.project_id === project.id);
  const projInvoiceIds = new Set(projInvoices.map((inv) => inv.id));
  const projPayments = ctx.payments.filter(
    (pay) => (pay.invoice_id && projInvoiceIds.has(pay.invoice_id)) || pay.project_id === project.id
  );
  const projMaterials = ctx.materials.filter((mat) => mat.project_id === project.id);
  const projLabour = ctx.labourRecords.filter((lab) => lab.project_id === project.id);
  const projExpenses = ctx.expenses.filter((exp) => exp.project_id === project.id);
  const projSalaries = ctx.salaries.filter((sal) => sal.project_id === project.id);

  // Associated workers who worked on labour records for this project
  const projWorkerIds = new Set(projLabour.map((l) => l.worker_id));
  const projAttendance = ctx.attendanceRecords.filter((att) => projWorkerIds.has(att.worker_id));

  const f = calculateProjectFinancials(
    project,
    projInvoices,
    projPayments,
    projMaterials,
    projLabour,
    projExpenses,
    projSalaries
  );

  const wb = new ExcelWorkbook();

  // ---------------------------------------------------------------------------
  // Sheet 1: Project Summary
  // ---------------------------------------------------------------------------
  const s1 = wb.addSheet("Project Summary", { freezeHeader: true, autoFilter: false });
  s1.setColumnWidths([30, 35, 20]);
  s1.addRow(["Metric / Field", "Value", "Notes / Context"]);
  s1.addRow(["Project Name", project.name, "Solar Rooftop / Ground-Mount System"]);
  s1.addRow(["Customer", getCustomerName(project.customer_id), "Client Account"]);
  s1.addRow(["Status", project.status, "Operational State"]);
  s1.addRow(["Start Date", project.start_date || "—", "Project Commencement"]);
  s1.addRow(["End Date", project.end_date || "—", "Target Completion Date"]);
  s1.addRow(["Contract Value", { v: f.contractAmount, style: "currency" }, "Agreed Total Contract Value"]);
  s1.addRow(["Total Invoiced", { v: f.invoiced, style: "currency" }, "Billed Milestone Invoices"]);
  s1.addRow(["Cash Received", { v: f.cashReceived, style: "currency" }, "Collections to Date"]);
  s1.addRow(["Outstanding Due", { v: f.outstanding, style: "currency" }, "Invoiced minus Cash Received"]);
  s1.addRow(["—", "—", "—"]);
  s1.addRow(["Materials Cost", { v: f.materialCost, style: "currency" }, "Solar PV Modules, Inverters, BOS, Cables"]);
  s1.addRow(["Labour Wages", { v: f.labourWageCost, style: "currency" }, "Site Installation & Civil Wages"]);
  s1.addRow(["Transportation", { v: f.labourTransportation, style: "currency" }, "Freight, Equipment & Crew Transport"]);
  s1.addRow(["Food & Refreshments", { v: f.labourFood, style: "currency" }, "Site Meals & Daily Allowances"]);
  s1.addRow(["Accommodation", { v: f.labourAccommodation, style: "currency" }, "Technician & Worker Site Lodging"]);
  s1.addRow(["Other Project Expenses", { v: f.otherProjectExpenses, style: "currency" }, "Permits, Testing, Consumables"]);
  s1.addRow(["Allocated Staff Salaries", { v: f.allocatedSalaryCost, style: "currency" }, "Site Engineer & Supervisor Payroll"]);
  s1.addRow(["TOTAL DIRECT PROJECT COST", { v: f.totalProjectCost, style: "total_currency" }, "SUM OF ALL 7 COST COMPONENTS"]);
  s1.addRow(["ESTIMATED PROJECT PROFIT", { v: f.estimatedProjectProfit, style: "total_currency" }, "Contract Amount - Total Cost"]);
  s1.addRow(["PROFIT MARGIN", { v: `${f.profitMarginPercentage}%`, style: "total_label" }, "Estimated Profit / Contract Amount"]);

  // ---------------------------------------------------------------------------
  // Sheet 2: Materials
  // ---------------------------------------------------------------------------
  const s2 = wb.addSheet("Materials", { freezeHeader: true, autoFilter: true });
  s2.setColumnWidths([14, 20, 25, 12, 12, 16, 18, 22, 16, 25]);
  s2.addRow([
    "Date",
    "Category",
    "Material Name",
    "Quantity",
    "Unit",
    "Unit Rate",
    "Calculated Cost",
    "Supplier",
    "Payment Status",
    "Notes",
  ]);
  let mTotal = 0;
  for (const m of projMaterials) {
    const cost = calculateMaterialCost(m);
    mTotal += cost;
    s2.addRow([
      m.date,
      getCategoryName(m.category_id),
      m.name,
      { v: Number(m.quantity) || 0, style: "decimal" },
      m.unit || "units",
      { v: Number(m.rate) || 0, style: "currency" },
      { v: cost, style: "currency" },
      m.supplier || "—",
      m.payment_status || "PENDING",
      m.notes || "—",
    ]);
  }
  s2.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${projMaterials.length} Items`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: mTotal, style: "total_currency" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
  ]);

  // ---------------------------------------------------------------------------
  // Sheet 3: Labour Wages
  // ---------------------------------------------------------------------------
  const s3 = wb.addSheet("Labour Wages", { freezeHeader: true, autoFilter: true });
  s3.setColumnWidths([14, 22, 14, 16, 18, 16, 18, 25]);
  s3.addRow([
    "Date",
    "Worker Name",
    "Days Worked",
    "Daily Rate",
    "Gross Wage",
    "Advance Paid",
    "Balance Due",
    "Notes",
  ]);
  let lGross = 0;
  let lAdv = 0;
  let lBal = 0;
  for (const l of projLabour) {
    const gross = calculateLabourWageCost(l);
    const adv = Number(l.advance_paid) || 0;
    const bal = calculateLabourBalanceDue(l);
    lGross += gross;
    lAdv += adv;
    lBal += bal;
    s3.addRow([
      l.date,
      getWorkerName(l.worker_id),
      { v: Number(l.days) || 0, style: "decimal" },
      { v: Number(l.daily_rate) || 0, style: "currency" },
      { v: gross, style: "currency" },
      { v: adv, style: "currency" },
      { v: bal, style: "currency" },
      l.notes || "—",
    ]);
  }
  s3.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${projLabour.length} Records`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: lGross, style: "total_currency" },
    { v: lAdv, style: "total_currency" },
    { v: lBal, style: "total_currency" },
    { v: "—", style: "total_label" },
  ]);

  // ---------------------------------------------------------------------------
  // Sheet 4: Expenses
  // ---------------------------------------------------------------------------
  const s4 = wb.addSheet("Expenses", { freezeHeader: true, autoFilter: true });
  s4.setColumnWidths([14, 18, 20, 28, 16, 16, 18, 25]);
  s4.addRow([
    "Date",
    "Expense Type",
    "Category",
    "Description",
    "Amount",
    "Payment Mode",
    "Paid By",
    "Notes",
  ]);
  let expTotal = 0;
  for (const e of projExpenses) {
    const amt = Number(e.amount) || 0;
    expTotal += amt;
    s4.addRow([
      e.date,
      (e.expense_type || "OTHER").toUpperCase(),
      getCategoryName(e.category_id),
      e.description || "General Expense",
      { v: amt, style: "currency" },
      e.payment_method || "UPI",
      e.paid_by || "—",
      e.notes || "—",
    ]);
  }
  s4.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${projExpenses.length} Expenses`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: expTotal, style: "total_currency" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
  ]);

  // ---------------------------------------------------------------------------
  // Sheet 5: Allocated Salary
  // ---------------------------------------------------------------------------
  const s5 = wb.addSheet("Allocated Salary", { freezeHeader: true, autoFilter: true });
  s5.setColumnWidths([14, 22, 16, 14, 16, 16, 18, 14, 14, 25]);
  s5.addRow([
    "Month",
    "Employee Name",
    "Basic Salary",
    "Bonus",
    "Advance Deducted",
    "Other Deductions",
    "Net Final Salary",
    "Payment Date",
    "Status",
    "Notes",
  ]);
  let salTotal = 0;
  for (const s of projSalaries) {
    const net = calculateFinalSalary(s);
    salTotal += net;
    s5.addRow([
      s.month,
      s.employee_name,
      { v: Number(s.basic_salary) || 0, style: "currency" },
      { v: Number(s.bonus) || 0, style: "currency" },
      { v: Number(s.advance) || 0, style: "currency" },
      { v: Number(s.other_deduction) || 0, style: "currency" },
      { v: net, style: "currency" },
      s.payment_date || "—",
      s.payment_status || "PAID",
      s.notes || "—",
    ]);
  }
  s5.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${projSalaries.length} Salaries`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: salTotal, style: "total_currency" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
  ]);

  // ---------------------------------------------------------------------------
  // Sheet 6: Invoices
  // ---------------------------------------------------------------------------
  const s6 = wb.addSheet("Invoices", { freezeHeader: true, autoFilter: true });
  s6.setColumnWidths([18, 14, 14, 25, 16, 14, 18, 16, 16, 14, 25]);
  s6.addRow([
    "Invoice Number",
    "Issue Date",
    "Due Date",
    "Customer Name",
    "Subtotal Amount",
    "Tax Amount (GST)",
    "Total Invoice Amount",
    "Paid Amount",
    "Balance Due",
    "Status",
    "Notes",
  ]);
  let invBilled = 0;
  let invPaid = 0;
  let invBal = 0;
  for (const inv of projInvoices) {
    const linkedPayments = ctx.payments.filter((p) => p.invoice_id === inv.id && !p.deleted_at);
    const { paidAmount, balanceDue, status } = calculateInvoiceFinancials(inv, linkedPayments);
    const total = Number(inv.total_amount) || 0;
    invBilled += total;
    invPaid += paidAmount;
    invBal += balanceDue;
    s6.addRow([
      inv.invoice_number,
      inv.date,
      inv.due_date || "—",
      getCustomerName(inv.customer_id),
      { v: Number(inv.subtotal) || 0, style: "currency" },
      { v: Number(inv.gst_amount) || 0, style: "currency" },
      { v: total, style: "currency" },
      { v: paidAmount, style: "currency" },
      { v: balanceDue, style: "currency" },
      status,
      inv.notes || "—",
    ]);
  }
  s6.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${projInvoices.length} Invoices`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: invBilled, style: "total_currency" },
    { v: invPaid, style: "total_currency" },
    { v: invBal, style: "total_currency" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
  ]);

  // ---------------------------------------------------------------------------
  // Sheet 7: Payments
  // ---------------------------------------------------------------------------
  const s7 = wb.addSheet("Payments", { freezeHeader: true, autoFilter: true });
  s7.setColumnWidths([14, 25, 18, 18, 16, 22, 25]);
  s7.addRow([
    "Payment Date",
    "Customer Name",
    "Linked Invoice #",
    "Amount Paid",
    "Payment Method",
    "Reference / UTR",
    "Notes",
  ]);
  let payTotal = 0;
  for (const pay of projPayments) {
    const amt = Number(pay.amount) || 0;
    payTotal += amt;
    s7.addRow([
      pay.date,
      getCustomerName(pay.customer_id),
      getInvoiceNumber(pay.invoice_id),
      { v: amt, style: "currency" },
      pay.payment_method || "BANK_TRANSFER",
      pay.reference_number || "—",
      pay.notes || "—",
    ]);
  }
  s7.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${projPayments.length} Payments`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: payTotal, style: "total_currency" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
  ]);

  // ---------------------------------------------------------------------------
  // Sheet 8: Attendance (Associated Site Workers)
  // ---------------------------------------------------------------------------
  const s8 = wb.addSheet("Attendance", { freezeHeader: true, autoFilter: true });
  s8.setColumnWidths([14, 25, 14, 16, 16, 30]);
  s8.addRow([
    "Date",
    "Worker Name",
    "Status",
    "Daily Wage Rate",
    "Earned Wage (INR)",
    "Notes",
  ]);
  let attWage = 0;
  for (const a of projAttendance) {
    const worker = ctx.workers.find((w) => w.id === a.worker_id);
    const dailyRate = Number(worker?.default_daily_rate) || 0;
    let multiplier = 0;
    if (a.status === "Present") multiplier = 1;
    if (a.status === "Half Day") multiplier = 0.5;
    const wage = multiplier * dailyRate;
    attWage += wage;
    s8.addRow([
      a.attendance_date,
      getWorkerName(a.worker_id),
      a.status,
      { v: dailyRate, style: "currency" },
      { v: wage, style: "currency" },
      a.notes || "—",
    ]);
  }
  s8.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${projAttendance.length} Records`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: attWage, style: "total_currency" },
    { v: "—", style: "total_label" },
  ]);

  return wb.toBuffer();
}
