// =============================================================================
// KBP ENERGY PRIVATE LIMITED — INDIVIDUAL MODULE & PROJECT EXCEL EXPORT API
// GET /api/export/module?type=[module]&[filters...]
// =============================================================================

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  generateCustomersExport,
  generateProjectsExport,
  generateWorkersExport,
  generateAttendanceExport,
  generateMaterialsExport,
  generateLabourExport,
  generateExpensesExport,
  generateSalariesExport,
  generateInvoicesExport,
  generatePaymentsExport,
  generateProjectDetailExport,
  ExportFilterParams,
  ModuleExportContext,
} from "@/lib/excel/generate-module-export";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const supabase = createClient();

  // 1. Authenticate user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return new NextResponse("Unauthorized. Please sign in.", { status: 401 });
  }

  // 2. Fetch company membership
  const { data: member } = await supabase
    .from("company_members")
    .select("company_id, company_settings(*)")
    .eq("user_id", user.id)
    .single();

  if (!member?.company_id) {
    return new NextResponse("No company association found.", { status: 403 });
  }

  const companyName =
    (member.company_settings as any)?.company_name || "KBP ENERGY PRIVATE LIMITED";

  const searchParams = request.nextUrl.searchParams;
  const exportType = (searchParams.get("type") || "projects").toLowerCase();

  const filters: ExportFilterParams = {
    projectId: searchParams.get("projectId") || undefined,
    customerId: searchParams.get("customerId") || undefined,
    workerId: searchParams.get("workerId") || undefined,
    invoiceId: searchParams.get("invoiceId") || undefined,
    status: searchParams.get("status") || undefined,
    expenseType: searchParams.get("expenseType") || undefined,
    startDate: searchParams.get("startDate") || undefined,
    endDate: searchParams.get("endDate") || undefined,
    month: searchParams.get("month") || undefined,
  };

  // 3. Parallel fetch of database tables
  const [
    customersRes,
    projectsRes,
    workersRes,
    invoicesRes,
    paymentsRes,
    materialsRes,
    labourRes,
    attendanceRes,
    salariesRes,
    expensesRes,
    categoriesRes,
  ] = await Promise.all([
    supabase.from("customers").select("*").is("deleted_at", null).order("name", { ascending: true }),
    supabase.from("projects").select("*").is("deleted_at", null).order("created_at", { ascending: false }),
    supabase.from("workers").select("*").is("deleted_at", null).order("name", { ascending: true }),
    supabase.from("invoices").select("*").is("deleted_at", null).order("date", { ascending: false }),
    supabase.from("payments").select("*").is("deleted_at", null).order("date", { ascending: false }),
    supabase.from("materials").select("*").is("deleted_at", null).order("date", { ascending: false }),
    supabase.from("labour").select("*").is("deleted_at", null).order("date", { ascending: false }),
    supabase.from("attendance").select("*").is("deleted_at", null).order("attendance_date", { ascending: false }),
    supabase.from("salaries").select("*").is("deleted_at", null).order("month", { ascending: false }),
    supabase.from("expenses").select("*").is("deleted_at", null).order("date", { ascending: false }),
    supabase.from("categories").select("*").order("name", { ascending: true }),
  ]);

  const ctx: ModuleExportContext = {
    companyName,
    generatedDate: new Date().toISOString().split("T")[0],
    customers: customersRes.data || [],
    projects: projectsRes.data || [],
    workers: workersRes.data || [],
    invoices: invoicesRes.data || [],
    payments: paymentsRes.data || [],
    materials: materialsRes.data || [],
    labourRecords: labourRes.data || [],
    attendanceRecords: attendanceRes.data || [],
    salaries: salariesRes.data || [],
    expenses: expensesRes.data || [],
    categories: categoriesRes.data || [],
  };

  const todayStr = ctx.generatedDate;
  let excelBuffer: Buffer;
  let filename: string;

  try {
    switch (exportType) {
      case "customers":
        excelBuffer = generateCustomersExport(ctx);
        filename = `KBP_Customers_${todayStr}.xlsx`;
        break;

      case "projects":
        excelBuffer = generateProjectsExport(ctx, filters);
        filename = `KBP_Projects_${todayStr}.xlsx`;
        break;

      case "workers":
        excelBuffer = generateWorkersExport(ctx);
        filename = `KBP_Workers_${todayStr}.xlsx`;
        break;

      case "attendance":
        excelBuffer = generateAttendanceExport(ctx, filters);
        filename = `KBP_Attendance_${todayStr}.xlsx`;
        break;

      case "materials":
        excelBuffer = generateMaterialsExport(ctx, filters);
        filename = `KBP_Materials_${todayStr}.xlsx`;
        break;

      case "labour":
      case "labour_wages":
        excelBuffer = generateLabourExport(ctx, filters);
        filename = `KBP_Labour_Wages_${todayStr}.xlsx`;
        break;

      case "expenses":
        excelBuffer = generateExpensesExport(ctx, filters);
        filename = `KBP_Expenses_${todayStr}.xlsx`;
        break;

      case "salaries":
        excelBuffer = generateSalariesExport(ctx, filters);
        filename = `KBP_Salaries_${todayStr}.xlsx`;
        break;

      case "invoices":
        excelBuffer = generateInvoicesExport(ctx, filters);
        filename = `KBP_Invoices_${todayStr}.xlsx`;
        break;

      case "payments":
        excelBuffer = generatePaymentsExport(ctx, filters);
        filename = `KBP_Payments_${todayStr}.xlsx`;
        break;

      case "project_detail":
      case "project": {
        const projectId = filters.projectId || ctx.projects[0]?.id;
        if (!projectId) {
          return new NextResponse("Project ID is required for project detail export.", { status: 400 });
        }
        const proj = ctx.projects.find((p) => p.id === projectId);
        const safeName = (proj?.name || "Project")
          .replace(/[^a-zA-Z0-9_-]/g, "_")
          .replace(/_+/g, "_");
        excelBuffer = generateProjectDetailExport(projectId, ctx);
        filename = `KBP_Project_${safeName}_${todayStr}.xlsx`;
        break;
      }

      default:
        return new NextResponse(`Unknown export type: ${exportType}`, { status: 400 });
    }
  } catch (err: any) {
    return new NextResponse(`Failed to generate export: ${err.message}`, { status: 500 });
  }

  return new NextResponse(new Uint8Array(excelBuffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Length": excelBuffer.length.toString(),
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
