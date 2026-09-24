// =============================================================================
// KBP ENERGY PRIVATE LIMITED — CENTRALIZED CALCULATION ENGINE
// Single source of truth for Dashboard, Project Details, and Excel Exports
// =============================================================================

import {
  Material,
  LabourRecord,
  SalaryRecord,
  ExpenseRecord,
  Invoice,
  Payment,
  ProjectFinancials,
  ProjectWithFinancials,
  CombinedProjectsFinancials,
  CompanyCostsFinancials,
  Project,
} from "../types/dashboard";

/**
 * 1. Material Single Item Cost
 * Formula: quantity × rate
 */
export function calculateMaterialCost(item: { quantity: number; rate: number }): number {
  const qty = Number(item.quantity) || 0;
  const rate = Number(item.rate) || 0;
  return Math.round(qty * rate * 100) / 100;
}

/**
 * 2. Labour Wage Gross Cost
 * Formula: days × daily_rate
 */
export function calculateLabourWageCost(item: { days: number; daily_rate: number }): number {
  const days = Number(item.days) || 0;
  const rate = Number(item.daily_rate) || 0;
  return Math.round(days * rate * 100) / 100;
}

/**
 * 3. Labour Worker Balance Due
 * Formula: (days × daily_rate) - advance_paid
 * Note: Advance paid reduces balance due, NOT gross project labour cost.
 */
export function calculateLabourBalanceDue(item: {
  days: number;
  daily_rate: number;
  advance_paid: number;
}): number {
  const gross = calculateLabourWageCost(item);
  const adv = Number(item.advance_paid) || 0;
  return Math.round((gross - adv) * 100) / 100;
}

/**
 * 4. Staff Final Salary
 * Formula: basic_salary + bonus - advance - other_deduction
 */
export function calculateFinalSalary(item: {
  basic_salary: number;
  bonus: number;
  advance: number;
  other_deduction: number;
}): number {
  const basic = Number(item.basic_salary) || 0;
  const bonus = Number(item.bonus) || 0;
  const adv = Number(item.advance) || 0;
  const ded = Number(item.other_deduction) || 0;
  return Math.round((basic + bonus - adv - ded) * 100) / 100;
}

/**
 * 5. Compute Project-Level Financial Metrics
 * Explicitly aggregates records assigned to a single project.
 */
export function calculateProjectFinancials(
  project: Project,
  invoices: Invoice[],
  payments: Payment[],
  materials: Material[],
  labourRecords: LabourRecord[],
  expenses: ExpenseRecord[],
  salaries: SalaryRecord[]
): ProjectFinancials {
  const contractAmount = Number(project.contract_amount) || 0;

  // Invoiced Revenue = Sum of all invoices for this project
  const invoiced = invoices.reduce((sum, inv) => sum + (Number(inv.total_amount) || 0), 0);

  // Cash Received = Sum of all payments linked to invoices of this project
  const invoiceIds = new Set(invoices.map((inv) => inv.id));
  const cashReceived = payments
    .filter((p) => (p.invoice_id && invoiceIds.has(p.invoice_id)) || !p.invoice_id)
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  // Outstanding = Invoiced - Cash Received
  const outstanding = Math.max(0, Math.round((invoiced - cashReceived) * 100) / 100);

  // Material Total
  const materialCost = materials.reduce(
    (sum, m) => sum + calculateMaterialCost(m),
    0
  );

  // Labour Wages Gross Total
  const labourWageCost = labourRecords.reduce(
    (sum, l) => sum + calculateLabourWageCost(l),
    0
  );

  // Labour Advances Total
  const labourAdvancePaid = labourRecords.reduce(
    (sum, l) => sum + (Number(l.advance_paid) || 0),
    0
  );

  // Labour Balance Due
  const labourBalanceDue = Math.round((labourWageCost - labourAdvancePaid) * 100) / 100;

  // Structured Expense Classifications (Zero text matching!)
  let labourTransportation = 0;
  let labourFood = 0;
  let labourAccommodation = 0;
  let otherProjectExpenses = 0;

  for (const exp of expenses) {
    const amt = Number(exp.amount) || 0;
    switch (exp.expense_type) {
      case "LABOUR_TRANSPORTATION":
        labourTransportation += amt;
        break;
      case "LABOUR_FOOD":
        labourFood += amt;
        break;
      case "LABOUR_ACCOMMODATION":
        labourAccommodation += amt;
        break;
      case "OTHER":
      default:
        otherProjectExpenses += amt;
        break;
    }
  }

  // Allocated Salaries for this project
  const allocatedSalaryCost = salaries.reduce(
    (sum, s) => sum + calculateFinalSalary(s),
    0
  );

  // Total Project Cost = Materials + Labour Wages + Transport + Food + Accommodation + Allocated Salary + Other Expenses
  const totalProjectCost = Math.round(
    (materialCost +
      labourWageCost +
      labourTransportation +
      labourFood +
      labourAccommodation +
      allocatedSalaryCost +
      otherProjectExpenses) *
      100
  ) / 100;

  // Estimated Project Profit = Contract Amount - Total Project Cost
  const estimatedProjectProfit = Math.round((contractAmount - totalProjectCost) * 100) / 100;

  const profitMarginPercentage =
    contractAmount > 0
      ? Math.round(((estimatedProjectProfit / contractAmount) * 100) * 10) / 10
      : 0;

  return {
    projectId: project.id,
    contractAmount,
    invoiced: Math.round(invoiced * 100) / 100,
    cashReceived: Math.round(cashReceived * 100) / 100,
    outstanding,
    materialCost: Math.round(materialCost * 100) / 100,
    labourWageCost: Math.round(labourWageCost * 100) / 100,
    labourAdvancePaid: Math.round(labourAdvancePaid * 100) / 100,
    labourBalanceDue,
    labourTransportation: Math.round(labourTransportation * 100) / 100,
    labourFood: Math.round(labourFood * 100) / 100,
    labourAccommodation: Math.round(labourAccommodation * 100) / 100,
    allocatedSalaryCost: Math.round(allocatedSalaryCost * 100) / 100,
    otherProjectExpenses: Math.round(otherProjectExpenses * 100) / 100,
    totalProjectCost,
    estimatedProjectProfit,
    profitMarginPercentage,
  };
}

/**
 * 6. Combined Projects Financial Summary
 * Mathematical sum of individual project calculations (exact parity).
 */
export function calculateCombinedProjectsFinancials(
  projectsWithFinancials: ProjectWithFinancials[]
): CombinedProjectsFinancials {
  const combined = projectsWithFinancials.reduce(
    (acc, p) => {
      const f = p.financials;
      acc.totalContractValue += f.contractAmount;
      acc.totalInvoiced += f.invoiced;
      acc.totalCashReceived += f.cashReceived;
      acc.totalOutstanding += f.outstanding;
      acc.totalMaterialCost += f.materialCost;
      acc.totalLabourWageCost += f.labourWageCost;
      acc.totalLabourAdvancePaid += f.labourAdvancePaid;
      acc.totalLabourTransportation += f.labourTransportation;
      acc.totalLabourFood += f.labourFood;
      acc.totalLabourAccommodation += f.labourAccommodation;
      acc.totalAllocatedSalaryCost += f.allocatedSalaryCost;
      acc.totalOtherProjectExpenses += f.otherProjectExpenses;
      acc.totalProjectCost += f.totalProjectCost;
      acc.combinedEstimatedProjectProfit += f.estimatedProjectProfit;
      return acc;
    },
    {
      totalContractValue: 0,
      totalInvoiced: 0,
      totalCashReceived: 0,
      totalOutstanding: 0,
      totalMaterialCost: 0,
      totalLabourWageCost: 0,
      totalLabourAdvancePaid: 0,
      totalLabourTransportation: 0,
      totalLabourFood: 0,
      totalLabourAccommodation: 0,
      totalAllocatedSalaryCost: 0,
      totalOtherProjectExpenses: 0,
      totalProjectCost: 0,
      combinedEstimatedProjectProfit: 0,
      averageProfitMarginPercentage: 0,
      projectCount: projectsWithFinancials.length,
    }
  );

  // Round all totals to 2 decimal points
  combined.totalContractValue = Math.round(combined.totalContractValue * 100) / 100;
  combined.totalInvoiced = Math.round(combined.totalInvoiced * 100) / 100;
  combined.totalCashReceived = Math.round(combined.totalCashReceived * 100) / 100;
  combined.totalOutstanding = Math.round(combined.totalOutstanding * 100) / 100;
  combined.totalMaterialCost = Math.round(combined.totalMaterialCost * 100) / 100;
  combined.totalLabourWageCost = Math.round(combined.totalLabourWageCost * 100) / 100;
  combined.totalLabourAdvancePaid = Math.round(combined.totalLabourAdvancePaid * 100) / 100;
  combined.totalLabourTransportation = Math.round(combined.totalLabourTransportation * 100) / 100;
  combined.totalLabourFood = Math.round(combined.totalLabourFood * 100) / 100;
  combined.totalLabourAccommodation = Math.round(combined.totalLabourAccommodation * 100) / 100;
  combined.totalAllocatedSalaryCost = Math.round(combined.totalAllocatedSalaryCost * 100) / 100;
  combined.totalOtherProjectExpenses = Math.round(combined.totalOtherProjectExpenses * 100) / 100;
  combined.totalProjectCost = Math.round(combined.totalProjectCost * 100) / 100;
  combined.combinedEstimatedProjectProfit =
    Math.round(combined.combinedEstimatedProjectProfit * 100) / 100;

  combined.averageProfitMarginPercentage =
    combined.totalContractValue > 0
      ? Math.round(
          ((combined.combinedEstimatedProjectProfit / combined.totalContractValue) * 100) * 10
        ) / 10
      : 0;

  return combined;
}

/**
 * 7. Segregated Company Costs
 * Unassigned salaries (project_id IS NULL) and general company expenses (project_id IS NULL).
 * NOT subtracted from individual project profits.
 */
export function calculateCompanyCostsFinancials(
  unassignedSalaries: SalaryRecord[],
  generalExpenses: ExpenseRecord[]
): CompanyCostsFinancials {
  const companySalaries = unassignedSalaries.reduce(
    (sum, s) => sum + calculateFinalSalary(s),
    0
  );

  let generalTransportation = 0;
  let generalFood = 0;
  let generalAccommodation = 0;
  let otherGeneralExpenses = 0;

  for (const exp of generalExpenses) {
    const amt = Number(exp.amount) || 0;
    switch (exp.expense_type) {
      case "LABOUR_TRANSPORTATION":
        generalTransportation += amt;
        break;
      case "LABOUR_FOOD":
        generalFood += amt;
        break;
      case "LABOUR_ACCOMMODATION":
        generalAccommodation += amt;
        break;
      case "OTHER":
      default:
        otherGeneralExpenses += amt;
        break;
    }
  }

  const totalCompanyCosts =
    Math.round(
      (companySalaries +
        generalTransportation +
        generalFood +
        generalAccommodation +
        otherGeneralExpenses) *
        100
    ) / 100;

  return {
    companySalaries: Math.round(companySalaries * 100) / 100,
    generalTransportation: Math.round(generalTransportation * 100) / 100,
    generalFood: Math.round(generalFood * 100) / 100,
    generalAccommodation: Math.round(generalAccommodation * 100) / 100,
    otherGeneralExpenses: Math.round(otherGeneralExpenses * 100) / 100,
    totalCompanyCosts,
    salaryRecords: unassignedSalaries,
    generalExpenseRecords: generalExpenses,
  };
}

/**
 * 8. Invoice Status & Financial Helper
 */
export function deriveInvoiceStatus(
  totalAmount: number,
  paidAmount: number,
  dueDate?: string | null
): "UNPAID" | "PARTIALLY_PAID" | "PAID" | "OVERDUE" {
  const total = Number(totalAmount) || 0;
  const paid = Number(paidAmount) || 0;
  const balance = Math.max(0, Math.round((total - paid) * 100) / 100);

  if (total > 0 && balance <= 0) {
    return "PAID";
  }
  if (paid > 0 && balance > 0) {
    return "PARTIALLY_PAID";
  }
  if (dueDate) {
    const today = new Date().toISOString().split("T")[0];
    if (dueDate < today && balance > 0) {
      return "OVERDUE";
    }
  }
  return "UNPAID";
}

export function calculateInvoiceFinancials(
  invoice: Invoice,
  payments: Payment[]
): {
  paidAmount: number;
  balanceDue: number;
  status: "UNPAID" | "PARTIALLY_PAID" | "PAID" | "OVERDUE";
} {
  const invoicePayments = payments.filter(
    (p) => p.invoice_id === invoice.id && !p.deleted_at
  );
  const paidAmount = invoicePayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const total = Number(invoice.total_amount) || 0;
  const balanceDue = Math.max(0, Math.round((total - paidAmount) * 100) / 100);
  const status = deriveInvoiceStatus(total, paidAmount, invoice.due_date);

  return {
    paidAmount: Math.round(paidAmount * 100) / 100,
    balanceDue,
    status,
  };
}
