// =============================================================================
// KBP ENERGY PRIVATE LIMITED — EXCEL EXPORT API ROUTE
// GET /api/export/excel -> Returns native .xlsx workbook
// =============================================================================

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateKBPExcelWorkbook } from "@/lib/excel/generate-workbook";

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
    (member.company_settings as any)?.company_name ||
    "KBP ENERGY PRIVATE LIMITED";

  // 3. Parallel fetch of all company business records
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
    supabase
      .from("customers")
      .select("*")
      .is("deleted_at", null)
      .order("name", { ascending: true }),
    supabase
      .from("projects")
      .select("*")
      .is("deleted_at", null)
      .order("created_at", { ascending: false }),
    supabase
      .from("workers")
      .select("*")
      .is("deleted_at", null)
      .order("name", { ascending: true }),
    supabase
      .from("invoices")
      .select("*")
      .is("deleted_at", null)
      .order("date", { ascending: false }),
    supabase
      .from("payments")
      .select("*")
      .is("deleted_at", null)
      .order("date", { ascending: false }),
    supabase
      .from("materials")
      .select("*")
      .is("deleted_at", null)
      .order("date", { ascending: false }),
    supabase
      .from("labour")
      .select("*")
      .is("deleted_at", null)
      .order("date", { ascending: false }),
    supabase
      .from("attendance")
      .select("*")
      .is("deleted_at", null)
      .order("attendance_date", { ascending: false }),
    supabase
      .from("salaries")
      .select("*")
      .is("deleted_at", null)
      .order("month", { ascending: false }),
    supabase
      .from("expenses")
      .select("*")
      .is("deleted_at", null)
      .order("date", { ascending: false }),
    supabase
      .from("categories")
      .select("*")
      .order("name", { ascending: true }),
  ]);

  const todayStr = new Date().toISOString().split("T")[0];

  // 4. Generate native .xlsx workbook buffer
  const excelBuffer = generateKBPExcelWorkbook({
    companyName,
    generatedDate: todayStr,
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
  });

  const filename = `KBP_Energy_Business_Export_${todayStr}.xlsx`;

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
