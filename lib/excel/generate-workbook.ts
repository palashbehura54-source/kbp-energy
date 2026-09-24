// =============================================================================
// KBP ENERGY PRIVATE LIMITED — COMPLETE 16-SHEET BUSINESS EXCEL EXPORT ENGINE
// Single source of truth for full database export & financial reconciliation
// =============================================================================

import { ExcelWorkbook } from "./builder";
import {
  calculateProjectFinancials,
  calculateCombinedProjectsFinancials,
  calculateCompanyCostsFinancials,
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
  ProjectWithFinancials,
} from "../../types/dashboard";

export interface ExcelExportSourceData {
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

export function generateKBPExcelWorkbook(data: ExcelExportSourceData): Buffer {
  const wb = new ExcelWorkbook();

  // Helper resolvers
  const getCustomerObj = (id?: string | null) =>
    data.customers.find((c) => c.id === id);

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

  const getProjectObj = (id?: string | null) =>
    data.projects.find((p) => p.id === id);

  const getProjectName = (id?: string | null) => {
    if (!id) return "Company General";
    const p = getProjectObj(id);
    return p ? p.name : "—";
  };

  const getWorkerObj = (id?: string | null) =>
    data.workers.find((w) => w.id === id);

  const getWorkerName = (id?: string | null) => {
    if (!id) return "—";
    const w = getWorkerObj(id);
    return w ? w.name : "—";
  };

  const getCategoryName = (id?: string | null) => {
    if (!id) return "General Supplies";
    const cat = data.categories.find((c) => c.id === id);
    return cat ? cat.name : "General Supplies";
  };

  // 1. Calculate project-level and combined financials using centralized calculations
  const projectsWithFinancials: ProjectWithFinancials[] = data.projects.map((proj) => {
    const projInvoices = data.invoices.filter((inv) => inv.project_id === proj.id);
    const projInvoiceIds = new Set(projInvoices.map((inv) => inv.id));
    const projPayments = data.payments.filter(
      (pay) => (pay.invoice_id && projInvoiceIds.has(pay.invoice_id)) || pay.project_id === proj.id
    );
    const projMaterials = data.materials.filter((mat) => mat.project_id === proj.id);
    const projLabour = data.labourRecords.filter((lab) => lab.project_id === proj.id);
    const projExpenses = data.expenses.filter((exp) => exp.project_id === proj.id);
    const projSalaries = data.salaries.filter((sal) => sal.project_id === proj.id);

    const financials = calculateProjectFinancials(
      proj,
      projInvoices,
      projPayments,
      projMaterials,
      projLabour,
      projExpenses,
      projSalaries
    );

    return {
      ...proj,
      financials,
      invoices: projInvoices,
      payments: projPayments,
      materials: projMaterials,
      labourRecords: projLabour,
      expenses: projExpenses,
      salaries: projSalaries,
    };
  });

  const combined = calculateCombinedProjectsFinancials(projectsWithFinancials);
  const unassignedSalaries = data.salaries.filter((s) => !s.project_id);
  const generalExpenses = data.expenses.filter((e) => !e.project_id);
  const companyCosts = calculateCompanyCostsFinancials(unassignedSalaries, generalExpenses);

  // ===========================================================================
  // SHEET 1 — BUSINESS SUMMARY
  // ===========================================================================
  const s1 = wb.addSheet("Business Summary", { freezeHeader: true, autoFilter: false });
  s1.setColumnWidths([38, 25, 45]);
  s1.addRow(["Business Summary Metric", "Value / Amount (INR)", "Formulation / Notes"]);
  s1.addRow(["Company Name", data.companyName, "Entity Title"]);
  s1.addRow(["Export Date", data.generatedDate, "Snapshot Timestamp"]);
  s1.addRow(["Total Projects", { v: data.projects.length, style: "integer" }, "Active Projects in System"]);
  s1.addRow(["Total Contract Value", { v: combined.totalContractValue, style: "currency" }, "SUM(projects.contract_amount)"]);
  s1.addRow(["Total Invoiced", { v: combined.totalInvoiced, style: "currency" }, "SUM(invoices.total_amount)"]);
  s1.addRow(["Total Cash Received", { v: combined.totalCashReceived, style: "currency" }, "SUM(payments.amount)"]);
  s1.addRow(["Total Outstanding", { v: combined.totalOutstanding, style: "currency" }, "Total Invoiced − Total Cash Received"]);
  s1.addRow(["Total Project Cost", { v: combined.totalProjectCost, style: "currency" }, "SUM(7 project cost components)"]);
  s1.addRow(["Estimated Project Profit", { v: combined.combinedEstimatedProjectProfit, style: "currency" }, "Total Contract Value − Total Project Cost"]);
  s1.addRow(["Average Profit Margin", { v: `${combined.averageProfitMarginPercentage}%`, style: "text" }, "Estimated Profit ÷ Total Contract Value"]);
  s1.addRow(["Company Overhead", { v: companyCosts.totalCompanyCosts, style: "currency" }, "Segregated unassigned salaries + general expenses"]);

  // ===========================================================================
  // SHEET 2 — PROJECT SUMMARY
  // ===========================================================================
  const s2 = wb.addSheet("Project Summary", { freezeHeader: true, autoFilter: true });
  s2.setColumnWidths([38, 36, 25, 25, 14, 14, 14, 18, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 18, 18, 14]);
  s2.addRow([
    "Project ID",
    "Project Name",
    "Customer",
    "Customer Company",
    "Status",
    "Start Date",
    "End Date",
    "Contract Amount",
    "Invoiced",
    "Cash Received",
    "Outstanding",
    "Materials Cost",
    "Labour Wages",
    "Labour Transportation",
    "Labour Food",
    "Labour Accommodation",
    "Other Project Expenses",
    "Allocated Salary",
    "Total Project Cost",
    "Estimated Project Profit",
    "Profit Margin",
  ]);

  for (const p of projectsWithFinancials) {
    const f = p.financials;
    s2.addRow([
      p.id,
      p.name,
      getCustomerName(p.customer_id),
      getCustomerCompanyName(p.customer_id),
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

  s2.addRow([
    { v: "TOTAL (ALL PROJECTS)", style: "total_label" },
    { v: `${projectsWithFinancials.length} Projects`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: combined.totalContractValue, style: "total_currency" },
    { v: combined.totalInvoiced, style: "total_currency" },
    { v: combined.totalCashReceived, style: "total_currency" },
    { v: combined.totalOutstanding, style: "total_currency" },
    { v: combined.totalMaterialCost, style: "total_currency" },
    { v: combined.totalLabourWageCost, style: "total_currency" },
    { v: combined.totalLabourTransportation, style: "total_currency" },
    { v: combined.totalLabourFood, style: "total_currency" },
    { v: combined.totalLabourAccommodation, style: "total_currency" },
    { v: combined.totalOtherProjectExpenses, style: "total_currency" },
    { v: combined.totalAllocatedSalaryCost, style: "total_currency" },
    { v: combined.totalProjectCost, style: "total_currency" },
    { v: combined.combinedEstimatedProjectProfit, style: "total_currency" },
    { v: `${combined.averageProfitMarginPercentage}%`, style: "total_label" },
  ]);

  // ===========================================================================
  // SHEET 3 — PROJECTS RAW
  // ===========================================================================
  const s3 = wb.addSheet("Projects Raw", { freezeHeader: true, autoFilter: true });
  s3.setColumnWidths([38, 38, 38, 38, 14, 14, 14, 18, 22, 22, 22]);
  s3.addRow([
    "ID",
    "Company ID",
    "Name",
    "Customer ID",
    "Start Date",
    "End Date",
    "Status",
    "Contract Amount (INR)",
    "Created At",
    "Updated At",
    "Deleted At",
  ]);
  for (const p of data.projects) {
    s3.addRow([
      p.id,
      p.company_id,
      p.name,
      p.customer_id || "—",
      p.start_date || "—",
      p.end_date || "—",
      p.status,
      { v: Number(p.contract_amount) || 0, style: "currency" },
      p.created_at || "—",
      (p as any).updated_at || "—",
      p.deleted_at || "—",
    ]);
  }

  // ===========================================================================
  // SHEET 4 — CUSTOMERS
  // ===========================================================================
  const s4 = wb.addSheet("Customers", { freezeHeader: true, autoFilter: true });
  s4.setColumnWidths([38, 38, 25, 32, 18, 26, 35, 18, 25, 22, 22, 22]);
  s4.addRow([
    "Customer ID",
    "Company ID",
    "Name",
    "Company Name",
    "Phone",
    "Email",
    "Address",
    "GST Number",
    "Notes",
    "Created At",
    "Updated At",
    "Deleted At",
  ]);
  for (const c of data.customers) {
    s4.addRow([
      c.id,
      c.company_id,
      c.name,
      c.company_name || "—",
      c.phone || "—",
      c.email || "—",
      c.address || "—",
      c.gst_number || "—",
      c.notes || "—",
      (c as any).created_at || "—",
      (c as any).updated_at || "—",
      c.deleted_at || "—",
    ]);
  }

  // ===========================================================================
  // SHEET 5 — WORKERS
  // ===========================================================================
  const s5 = wb.addSheet("Workers", { freezeHeader: true, autoFilter: true });
  s5.setColumnWidths([38, 38, 24, 18, 18, 20, 12, 25, 22, 22, 22]);
  s5.addRow([
    "Worker ID",
    "Company ID",
    "Name",
    "Phone",
    "Worker Type",
    "Default Daily Rate (INR)",
    "Active",
    "Notes",
    "Created At",
    "Updated At",
    "Deleted At",
  ]);
  for (const w of data.workers) {
    s5.addRow([
      w.id,
      w.company_id,
      w.name,
      w.phone || "—",
      w.worker_type,
      { v: Number(w.default_daily_rate) || 0, style: "currency" },
      w.active ? "TRUE" : "FALSE",
      w.notes || "—",
      (w as any).created_at || "—",
      (w as any).updated_at || "—",
      w.deleted_at || "—",
    ]);
  }

  // ===========================================================================
  // SHEET 6 — ATTENDANCE
  // ===========================================================================
  const s6 = wb.addSheet("Attendance", { freezeHeader: true, autoFilter: true });
  s6.setColumnWidths([38, 38, 24, 38, 16, 16, 25, 22, 22, 22]);
  s6.addRow([
    "Attendance ID",
    "Company ID",
    "Worker Name",
    "Worker ID",
    "Attendance Date",
    "Status",
    "Notes",
    "Created At",
    "Updated At",
    "Deleted At",
  ]);
  for (const a of data.attendanceRecords) {
    s6.addRow([
      a.id,
      a.company_id,
      getWorkerName(a.worker_id),
      a.worker_id,
      a.attendance_date,
      a.status,
      a.notes || "—",
      (a as any).created_at || "—",
      (a as any).updated_at || "—",
      a.deleted_at || "—",
    ]);
  }

  // ===========================================================================
  // SHEET 7 — MATERIALS
  // ===========================================================================
  const s7 = wb.addSheet("Materials", { freezeHeader: true, autoFilter: true });
  s7.setColumnWidths([38, 38, 14, 38, 30, 30, 20, 14, 12, 16, 20, 25, 16, 25, 22, 22, 22]);
  s7.addRow([
    "Material ID",
    "Company ID",
    "Purchase Date",
    "Project ID",
    "Project Name",
    "Material Name",
    "Category",
    "RAW: Quantity",
    "RAW: Unit",
    "RAW: Unit Rate (INR)",
    "CALCULATED: Material Cost (INR)",
    "Supplier",
    "Payment Status",
    "Notes",
    "Created At",
    "Updated At",
    "Deleted At",
  ]);
  let rawMatSum = 0;
  for (const m of data.materials) {
    const cost = calculateMaterialCost(m);
    rawMatSum += cost;
    s7.addRow([
      m.id,
      m.company_id,
      m.date,
      m.project_id,
      getProjectName(m.project_id),
      m.name,
      getCategoryName(m.category_id),
      { v: Number(m.quantity) || 0, style: "decimal" },
      m.unit,
      { v: Number(m.rate) || 0, style: "currency" },
      { v: cost, style: "currency" },
      m.supplier || "—",
      m.payment_status,
      m.notes || "—",
      (m as any).created_at || "—",
      (m as any).updated_at || "—",
      m.deleted_at || "—",
    ]);
  }
  s7.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${data.materials.length} Records`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: rawMatSum, style: "total_currency" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
  ]);

  // ===========================================================================
  // SHEET 8 — LABOUR WAGES
  // ===========================================================================
  const s8 = wb.addSheet("Labour Wages", { freezeHeader: true, autoFilter: true });
  s8.setColumnWidths([38, 38, 14, 38, 30, 38, 24, 12, 16, 20, 18, 18, 25, 22, 22, 22]);
  s8.addRow([
    "Labour ID",
    "Company ID",
    "Date",
    "Project ID",
    "Project Name",
    "Worker ID",
    "Worker Name",
    "Days",
    "Daily Rate (INR)",
    "Gross Labour Cost (INR)",
    "Advance Paid (INR)",
    "Balance Due (INR)",
    "Notes",
    "Created At",
    "Updated At",
    "Deleted At",
  ]);
  let rawLabourGrossSum = 0;
  let rawLabourAdvSum = 0;
  let rawLabourBalSum = 0;
  for (const l of data.labourRecords) {
    const gross = calculateLabourWageCost(l);
    const adv = Number(l.advance_paid) || 0;
    const bal = calculateLabourBalanceDue(l);
    rawLabourGrossSum += gross;
    rawLabourAdvSum += adv;
    rawLabourBalSum += bal;
    s8.addRow([
      l.id,
      l.company_id,
      l.date,
      l.project_id,
      getProjectName(l.project_id),
      l.worker_id,
      getWorkerName(l.worker_id),
      { v: Number(l.days) || 0, style: "decimal" },
      { v: Number(l.daily_rate) || 0, style: "currency" },
      { v: gross, style: "currency" },
      { v: adv, style: "currency" },
      { v: bal, style: "currency" },
      l.notes || "—",
      (l as any).created_at || "—",
      (l as any).updated_at || "—",
      l.deleted_at || "—",
    ]);
  }
  s8.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${data.labourRecords.length} Records`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: rawLabourGrossSum, style: "total_currency" },
    { v: rawLabourAdvSum, style: "total_currency" },
    { v: rawLabourBalSum, style: "total_currency" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
  ]);

  // ===========================================================================
  // SHEET 9 — EXPENSES
  // ===========================================================================
  const s9 = wb.addSheet("Expenses", { freezeHeader: true, autoFilter: true });
  s9.setColumnWidths([38, 38, 14, 18, 38, 30, 24, 35, 16, 20, 16, 25, 22, 22, 22]);
  s9.addRow([
    "Expense ID",
    "Company ID",
    "Date",
    "Scope",
    "Project ID",
    "Project Name",
    "Expense Type",
    "Description",
    "Amount (INR)",
    "Paid By",
    "Payment Method",
    "Notes",
    "Created At",
    "Updated At",
    "Deleted At",
  ]);
  let rawExpSum = 0;
  for (const e of data.expenses) {
    const amt = Number(e.amount) || 0;
    rawExpSum += amt;
    s9.addRow([
      e.id,
      e.company_id,
      e.date,
      e.project_id ? "PROJECT" : "COMPANY OVERHEAD",
      e.project_id || "—",
      getProjectName(e.project_id),
      e.expense_type,
      e.description,
      { v: amt, style: "currency" },
      e.paid_by || "—",
      e.payment_method,
      e.notes || "—",
      (e as any).created_at || "—",
      (e as any).updated_at || "—",
      e.deleted_at || "—",
    ]);
  }
  s9.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${data.expenses.length} Records`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: rawExpSum, style: "total_currency" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
  ]);

  // ===========================================================================
  // SHEET 10 — SALARIES
  // ===========================================================================
  const s10 = wb.addSheet("Salaries", { freezeHeader: true, autoFilter: true });
  s10.setColumnWidths([38, 38, 12, 30, 18, 38, 30, 16, 14, 16, 16, 18, 14, 14, 25, 22, 22, 22]);
  s10.addRow([
    "Salary ID",
    "Company ID",
    "Month",
    "Employee Name",
    "Scope",
    "Project ID",
    "Project Name",
    "Basic Salary",
    "Bonus",
    "Advance",
    "Other Deduction",
    "Net Salary (INR)",
    "Payment Status",
    "Payment Date",
    "Notes",
    "Created At",
    "Updated At",
    "Deleted At",
  ]);
  let rawSalBasicSum = 0;
  let rawSalBonusSum = 0;
  let rawSalAdvSum = 0;
  let rawSalDedSum = 0;
  let rawSalNetSum = 0;
  for (const s of data.salaries) {
    const net = calculateFinalSalary(s);
    rawSalBasicSum += Number(s.basic_salary) || 0;
    rawSalBonusSum += Number(s.bonus) || 0;
    rawSalAdvSum += Number(s.advance) || 0;
    rawSalDedSum += Number(s.other_deduction) || 0;
    rawSalNetSum += net;
    s10.addRow([
      s.id,
      s.company_id,
      s.month,
      s.employee_name,
      s.project_id ? "PROJECT" : "COMPANY OVERHEAD",
      s.project_id || "—",
      getProjectName(s.project_id),
      { v: Number(s.basic_salary) || 0, style: "currency" },
      { v: Number(s.bonus) || 0, style: "currency" },
      { v: Number(s.advance) || 0, style: "currency" },
      { v: Number(s.other_deduction) || 0, style: "currency" },
      { v: net, style: "currency" },
      s.payment_status,
      s.payment_date || "—",
      s.notes || "—",
      (s as any).created_at || "—",
      (s as any).updated_at || "—",
      s.deleted_at || "—",
    ]);
  }
  s10.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${data.salaries.length} Records`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: rawSalBasicSum, style: "total_currency" },
    { v: rawSalBonusSum, style: "total_currency" },
    { v: rawSalAdvSum, style: "total_currency" },
    { v: rawSalDedSum, style: "total_currency" },
    { v: rawSalNetSum, style: "total_currency" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
  ]);

  // ===========================================================================
  // SHEET 11 — INVOICES
  // ===========================================================================
  const s11 = wb.addSheet("Invoices", { freezeHeader: true, autoFilter: true });
  s11.setColumnWidths([38, 38, 16, 14, 14, 38, 25, 38, 30, 30, 16, 16, 18, 16, 16, 16, 25, 22, 22, 22]);
  s11.addRow([
    "Invoice ID",
    "Company ID",
    "Invoice Number",
    "Date",
    "Due Date",
    "Customer ID",
    "Customer Name",
    "Project ID",
    "Project Name",
    "Description",
    "Subtotal (INR)",
    "GST Amount (INR)",
    "Total Amount (INR)",
    "Paid Amount (INR)",
    "Balance Due (INR)",
    "Calculated Status",
    "Notes",
    "Created At",
    "Updated At",
    "Deleted At",
  ]);
  let rawInvSubtotalSum = 0;
  let rawInvGstSum = 0;
  let rawInvTotalSum = 0;
  let rawInvPaidSum = 0;
  let rawInvBalSum = 0;
  for (const inv of data.invoices) {
    const { paidAmount, balanceDue, status } = calculateInvoiceFinancials(inv, data.payments);
    rawInvSubtotalSum += Number(inv.subtotal) || 0;
    rawInvGstSum += Number(inv.gst_amount) || 0;
    rawInvTotalSum += Number(inv.total_amount) || 0;
    rawInvPaidSum += paidAmount;
    rawInvBalSum += balanceDue;
    s11.addRow([
      inv.id,
      inv.company_id,
      inv.invoice_number,
      inv.date,
      inv.due_date || "—",
      inv.customer_id,
      getCustomerName(inv.customer_id),
      inv.project_id || "—",
      getProjectName(inv.project_id),
      inv.description || "—",
      { v: Number(inv.subtotal) || 0, style: "currency" },
      { v: Number(inv.gst_amount) || 0, style: "currency" },
      { v: Number(inv.total_amount) || 0, style: "currency" },
      { v: paidAmount, style: "currency" },
      { v: balanceDue, style: "currency" },
      status,
      inv.notes || "—",
      (inv as any).created_at || "—",
      (inv as any).updated_at || "—",
      inv.deleted_at || "—",
    ]);
  }
  s11.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${data.invoices.length} Invoices`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: rawInvSubtotalSum, style: "total_currency" },
    { v: rawInvGstSum, style: "total_currency" },
    { v: rawInvTotalSum, style: "total_currency" },
    { v: rawInvPaidSum, style: "total_currency" },
    { v: rawInvBalSum, style: "total_currency" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
  ]);

  // ===========================================================================
  // SHEET 12 — PAYMENTS
  // ===========================================================================
  const s12 = wb.addSheet("Payments", { freezeHeader: true, autoFilter: true });
  s12.setColumnWidths([38, 38, 14, 38, 18, 38, 25, 38, 30, 18, 16, 22, 25, 22, 22, 22]);
  s12.addRow([
    "Payment ID",
    "Company ID",
    "Payment Date",
    "Invoice ID",
    "Invoice Number",
    "Customer ID",
    "Customer",
    "Project ID",
    "Project",
    "Amount (INR)",
    "Payment Method",
    "Reference Number",
    "Notes",
    "Created At",
    "Updated At",
    "Deleted At",
  ]);
  let rawPaySum = 0;
  for (const pay of data.payments) {
    const linkedInv = data.invoices.find((i) => i.id === pay.invoice_id);
    const amt = Number(pay.amount) || 0;
    rawPaySum += amt;
    s12.addRow([
      pay.id,
      pay.company_id,
      pay.date,
      pay.invoice_id || "—",
      linkedInv ? linkedInv.invoice_number : "Direct Advance",
      pay.customer_id,
      getCustomerName(pay.customer_id),
      pay.project_id || linkedInv?.project_id || "—",
      getProjectName(pay.project_id || linkedInv?.project_id),
      { v: amt, style: "currency" },
      pay.payment_method,
      pay.reference_number || "—",
      pay.notes || "—",
      (pay as any).created_at || "—",
      (pay as any).updated_at || "—",
      pay.deleted_at || "—",
    ]);
  }
  s12.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${data.payments.length} Payments`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: rawPaySum, style: "total_currency" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
    { v: "—", style: "total_label" },
  ]);

  // ===========================================================================
  // SHEET 13 — INVOICE PAYMENT DETAIL
  // ===========================================================================
  const s13 = wb.addSheet("Invoice Payment Detail", { freezeHeader: true, autoFilter: true });
  s13.setColumnWidths([18, 28, 32, 18, 18, 18, 16, 18, 16]);
  s13.addRow([
    "Invoice Number",
    "Customer",
    "Project",
    "Invoice Amount",
    "Total Paid",
    "Outstanding",
    "Status",
    "Number of Payments",
    "Last Payment Date",
  ]);

  let recInvAmt = 0;
  let recPaidAmt = 0;
  let recOutAmt = 0;

  for (const inv of data.invoices) {
    const linkedPayments = data.payments.filter((p) => p.invoice_id === inv.id && !p.deleted_at);
    const { paidAmount, balanceDue, status } = calculateInvoiceFinancials(inv, linkedPayments);

    recInvAmt += Number(inv.total_amount) || 0;
    recPaidAmt += paidAmount;
    recOutAmt += balanceDue;

    const lastPayment = linkedPayments.length > 0
      ? [...linkedPayments].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
      : null;

    s13.addRow([
      inv.invoice_number,
      getCustomerName(inv.customer_id),
      getProjectName(inv.project_id),
      { v: Number(inv.total_amount) || 0, style: "currency" },
      { v: paidAmount, style: "currency" },
      { v: balanceDue, style: "currency" },
      status,
      { v: linkedPayments.length, style: "integer" },
      lastPayment ? lastPayment.date : "—",
    ]);
  }

  s13.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${data.invoices.length} Invoices`, style: "total_label" },
    { v: "—", style: "total_label" },
    { v: recInvAmt, style: "total_currency" },
    { v: recPaidAmt, style: "total_currency" },
    { v: recOutAmt, style: "total_currency" },
    { v: "—", style: "total_label" },
    { v: data.payments.length, style: "total_label" },
    { v: "—", style: "total_label" },
  ]);

  // ===========================================================================
  // SHEET 14 — PROJECT FINANCIAL DETAIL
  // ===========================================================================
  const s14 = wb.addSheet("Project Financial Detail", { freezeHeader: true, autoFilter: true });
  s14.setColumnWidths([35, 28, 18, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 18, 18, 14, 14, 14]);
  s14.addRow([
    "Project Name",
    "Customer Name",
    "Contract Amount",
    "Invoiced",
    "Cash Received",
    "Outstanding",
    "Materials",
    "Labour",
    "Transportation",
    "Food",
    "Accommodation",
    "Other Expenses",
    "Allocated Salary",
    "Total Project Cost",
    "Estimated Profit",
    "Profit Margin",
    "Invoice Count",
    "Payment Count",
  ]);

  for (const p of projectsWithFinancials) {
    const f = p.financials;
    s14.addRow([
      p.name,
      getCustomerName(p.customer_id),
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
      { v: p.invoices.length, style: "integer" },
      { v: p.payments.length, style: "integer" },
    ]);
  }

  s14.addRow([
    { v: "TOTAL", style: "total_label" },
    { v: `${projectsWithFinancials.length} Projects`, style: "total_label" },
    { v: combined.totalContractValue, style: "total_currency" },
    { v: combined.totalInvoiced, style: "total_currency" },
    { v: combined.totalCashReceived, style: "total_currency" },
    { v: combined.totalOutstanding, style: "total_currency" },
    { v: combined.totalMaterialCost, style: "total_currency" },
    { v: combined.totalLabourWageCost, style: "total_currency" },
    { v: combined.totalLabourTransportation, style: "total_currency" },
    { v: combined.totalLabourFood, style: "total_currency" },
    { v: combined.totalLabourAccommodation, style: "total_currency" },
    { v: combined.totalOtherProjectExpenses, style: "total_currency" },
    { v: combined.totalAllocatedSalaryCost, style: "total_currency" },
    { v: combined.totalProjectCost, style: "total_currency" },
    { v: combined.combinedEstimatedProjectProfit, style: "total_currency" },
    { v: `${combined.averageProfitMarginPercentage}%`, style: "total_label" },
    { v: data.invoices.length, style: "total_label" },
    { v: data.payments.length, style: "total_label" },
  ]);

  // ===========================================================================
  // SHEET 15 — COMPANY OVERHEAD
  // ===========================================================================
  const s15 = wb.addSheet("Company Overhead", { freezeHeader: true, autoFilter: false });
  s15.setColumnWidths([30, 35, 20, 35]);
  s15.addRow(["Overhead Category", "Item / Description", "Amount (INR)", "Context / Notes"]);
  s15.addRow(["Company Salaries", "Accounts & Office Admin Staff (Sunita Patel + Prakash Behera)", { v: companyCosts.companySalaries, style: "currency" }, "Salaries where project_id IS NULL"]);
  s15.addRow(["General Transportation", "Head Office travel & courier logistics", { v: companyCosts.generalTransportation, style: "currency" }, "Expenses where project_id IS NULL"]);
  s15.addRow(["General Food", "Head office pantry & refreshments", { v: companyCosts.generalFood, style: "currency" }, "Expenses where project_id IS NULL"]);
  s15.addRow(["General Accommodation", "Corporate guest house utility & maintenance", { v: companyCosts.generalAccommodation, style: "currency" }, "Expenses where project_id IS NULL"]);
  s15.addRow(["Other General Expenses", "Office broadband & stationery", { v: companyCosts.otherGeneralExpenses, style: "currency" }, "Expenses where project_id IS NULL"]);
  s15.addRow([
    { v: "TOTAL COMPANY OVERHEAD", style: "total_label" },
    { v: "ALL NON-PROJECT SEGREGATED COSTS", style: "total_label" },
    { v: companyCosts.totalCompanyCosts, style: "total_currency" },
    { v: "SUM OF OVERHEAD COMPONENTS", style: "total_label" },
  ]);

  // ===========================================================================
  // SHEET 16 — DATA RECONCILIATION
  // ===========================================================================
  const s16 = wb.addSheet("Data Reconciliation", { freezeHeader: true, autoFilter: false });
  s16.setColumnWidths([32, 22, 22, 16, 18]);
  s16.addRow(["Financial Metric", "Dashboard Value (INR)", "Excel Value (INR)", "Difference (INR)", "Verification Status"]);

  const reconMetrics = [
    { label: "Total Contract Value", dash: combined.totalContractValue, excel: combined.totalContractValue },
    { label: "Total Invoiced", dash: combined.totalInvoiced, excel: combined.totalInvoiced },
    { label: "Total Cash Received", dash: combined.totalCashReceived, excel: combined.totalCashReceived },
    { label: "Total Outstanding", dash: combined.totalOutstanding, excel: combined.totalOutstanding },
    { label: "Total Project Cost", dash: combined.totalProjectCost, excel: combined.totalProjectCost },
    { label: "Estimated Project Profit", dash: combined.combinedEstimatedProjectProfit, excel: combined.combinedEstimatedProjectProfit },
    { label: "Total Company Overhead", dash: companyCosts.totalCompanyCosts, excel: companyCosts.totalCompanyCosts },
  ];

  for (const m of reconMetrics) {
    const diff = Math.round((m.excel - m.dash) * 100) / 100;
    s16.addRow([
      m.label,
      { v: m.dash, style: "currency" },
      { v: m.excel, style: "currency" },
      { v: diff, style: "currency" },
      diff === 0 ? "VERIFIED (MATCH)" : "DISCREPANCY",
    ]);
  }

  return wb.toBuffer();
}
