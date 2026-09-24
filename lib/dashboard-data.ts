// =============================================================================
// KBP ENERGY PRIVATE LIMITED — SERVER-SIDE DASHBOARD DATA FETCHER
// Securely retrieves and aggregates business data via Supabase RLS
// =============================================================================

import { createClient } from "@/lib/supabase/server";
import {
  DashboardData,
  ProjectWithFinancials,
  RecentActivityItem,
  AttendanceSummary,
  Project,
  Customer,
  Invoice,
  Payment,
  Material,
  LabourRecord,
  ExpenseRecord,
  SalaryRecord,
  AttendanceRecord,
  Worker,
} from "@/types/dashboard";
import {
  calculateProjectFinancials,
  calculateCombinedProjectsFinancials,
  calculateCompanyCostsFinancials,
} from "@/lib/calculations";

export async function getDashboardData(): Promise<DashboardData | null> {
  const supabase = createClient();

  // 1. Authenticate user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  // 2. Fetch company membership
  const { data: memberData } = await supabase
    .from("company_members")
    .select("role, company_id, company_settings(*)")
    .eq("user_id", user.id)
    .maybeSingle();

  const userRole = (memberData?.role as "admin" | "office") || "office";
  const companySettings = (memberData?.company_settings as any) || null;

  // 3. Parallel fetch of all business data within company RLS scope
  const [
    projectsRes,
    customersRes,
    invoicesRes,
    paymentsRes,
    materialsRes,
    labourRes,
    attendanceRes,
    salariesRes,
    expensesRes,
    workersRes,
  ] = await Promise.all([
    supabase
      .from("projects")
      .select("*, customer:customers(*)")
      .is("deleted_at", null)
      .order("created_at", { ascending: false }),
    supabase.from("customers").select("*").is("deleted_at", null),
    supabase
      .from("invoices")
      .select("*, customer:customers(*)")
      .is("deleted_at", null)
      .order("date", { ascending: false }),
    supabase
      .from("payments")
      .select("*, invoice:invoices(*)")
      .is("deleted_at", null)
      .order("date", { ascending: false }),
    supabase
      .from("materials")
      .select("*, category:categories(*)")
      .is("deleted_at", null)
      .order("date", { ascending: false }),
    supabase
      .from("labour")
      .select("*, worker:workers(*)")
      .is("deleted_at", null)
      .order("date", { ascending: false }),
    supabase
      .from("attendance")
      .select("*, worker:workers(*)")
      .is("deleted_at", null)
      .order("attendance_date", { ascending: false }),
    supabase
      .from("salaries")
      .select("*")
      .is("deleted_at", null)
      .order("month", { ascending: false }),
    supabase
      .from("expenses")
      .select("*, category:categories(*)")
      .is("deleted_at", null)
      .order("date", { ascending: false }),
    supabase.from("workers").select("*").is("deleted_at", null),
  ]);

  const rawProjects: Project[] = (projectsRes.data as any[]) || [];
  const rawInvoices: Invoice[] = (invoicesRes.data as any[]) || [];
  const rawPayments: Payment[] = (paymentsRes.data as any[]) || [];
  const rawMaterials: Material[] = (materialsRes.data as any[]) || [];
  const rawLabour: LabourRecord[] = (labourRes.data as any[]) || [];
  const rawAttendance: AttendanceRecord[] = (attendanceRes.data as any[]) || [];
  const rawSalaries: SalaryRecord[] = (salariesRes.data as any[]) || [];
  const rawExpenses: ExpenseRecord[] = (expensesRes.data as any[]) || [];
  const rawWorkers: Worker[] = (workersRes.data as any[]) || [];

  // 4. Project-wise financial aggregation
  const projectsWithFinancials: ProjectWithFinancials[] = rawProjects.map((proj) => {
    const projInvoices = rawInvoices.filter((inv) => inv.project_id === proj.id);
    const projInvoiceIds = new Set(projInvoices.map((inv) => inv.id));
    const projPayments = rawPayments.filter(
      (pay) => (pay.invoice_id && projInvoiceIds.has(pay.invoice_id)) || pay.project_id === proj.id
    );
    const projMaterials = rawMaterials.filter((mat) => mat.project_id === proj.id);
    const projLabour = rawLabour.filter((lab) => lab.project_id === proj.id);
    const projExpenses = rawExpenses.filter((exp) => exp.project_id === proj.id);
    const projSalaries = rawSalaries.filter((sal) => sal.project_id === proj.id);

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

  // 5. Combined Projects Calculation
  const combined = calculateCombinedProjectsFinancials(projectsWithFinancials);

  // 6. Company-Level Costs Calculation (Unassigned: project_id IS NULL)
  const unassignedSalaries = rawSalaries.filter((s) => !s.project_id);
  const generalExpenses = rawExpenses.filter((e) => !e.project_id);
  const companyCosts = calculateCompanyCostsFinancials(unassignedSalaries, generalExpenses);

  // 7. Attendance Presence Aggregation
  const todayStr = new Date().toISOString().split("T")[0];
  let presentCount = 0;
  let absentCount = 0;
  let halfDayCount = 0;
  let leaveCount = 0;
  let holidayCount = 0;
  let todayPresentCount = 0;
  let todayAbsentCount = 0;

  for (const att of rawAttendance) {
    if (att.status === "Present") presentCount++;
    else if (att.status === "Absent") absentCount++;
    else if (att.status === "Half Day") halfDayCount++;
    else if (att.status === "Leave") leaveCount++;
    else if (att.status === "Holiday") holidayCount++;

    if (att.attendance_date === todayStr) {
      if (att.status === "Present") todayPresentCount++;
      else if (att.status === "Absent") todayAbsentCount++;
    }
  }

  const attendanceSummary: AttendanceSummary = {
    totalRecords: rawAttendance.length,
    presentCount,
    absentCount,
    halfDayCount,
    leaveCount,
    holidayCount,
    todayPresentCount,
    todayAbsentCount,
  };

  // 8. Recent Activity Aggregation
  const activityItems: RecentActivityItem[] = [];

  for (const inv of rawInvoices) {
    activityItems.push({
      id: `inv-${inv.id}`,
      type: "INVOICE",
      date: inv.date,
      title: `Invoice #${inv.invoice_number}`,
      subtitle: (inv.customer as any)?.name || "Customer Invoice",
      amount: Number(inv.total_amount) || 0,
      badgeText: "Invoiced",
      badgeVariant: "blue",
    });
  }

  for (const pay of rawPayments) {
    activityItems.push({
      id: `pay-${pay.id}`,
      type: "PAYMENT",
      date: pay.date,
      title: `Payment via ${pay.payment_method}`,
      subtitle: pay.reference_number ? `Ref: ${pay.reference_number}` : "Customer Receipt",
      amount: Number(pay.amount) || 0,
      badgeText: "Received",
      badgeVariant: "green",
    });
  }

  for (const exp of rawExpenses) {
    activityItems.push({
      id: `exp-${exp.id}`,
      type: "EXPENSE",
      date: exp.date,
      title: exp.description || "Business Expense",
      subtitle: exp.project_id ? "Project Expense" : "Company Overhead",
      amount: Number(exp.amount) || 0,
      badgeText: "Expense",
      badgeVariant: "amber",
    });
  }

  for (const mat of rawMaterials) {
    activityItems.push({
      id: `mat-${mat.id}`,
      type: "MATERIAL",
      date: mat.date,
      title: `${mat.name} (${mat.quantity} ${mat.unit})`,
      subtitle: mat.supplier ? `Supplier: ${mat.supplier}` : "Project Material",
      amount: (Number(mat.quantity) || 0) * (Number(mat.rate) || 0),
      badgeText: "Material",
      badgeVariant: "slate",
    });
  }

  for (const lab of rawLabour) {
    activityItems.push({
      id: `lab-${lab.id}`,
      type: "LABOUR",
      date: lab.date,
      title: `${(lab.worker as any)?.name || "Worker"} (${lab.days} days)`,
      subtitle: `Rate: ₹${lab.daily_rate}/day`,
      amount: (Number(lab.days) || 0) * (Number(lab.daily_rate) || 0),
      badgeText: "Labour",
      badgeVariant: "purple",
    });
  }

  // Sort activities by date descending, take top 10
  activityItems.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const recentActivities = activityItems.slice(0, 8);

  return {
    companySettings,
    currentUser: {
      id: user.id,
      email: user.email || "",
      role: userRole,
    },
    projects: projectsWithFinancials,
    combined,
    companyCosts,
    attendanceSummary,
    recentActivities,
  };
}
