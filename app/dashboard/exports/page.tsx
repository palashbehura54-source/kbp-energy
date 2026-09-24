// =============================================================================
// KBP ENERGY PRIVATE LIMITED — EXPORT CENTER PAGE
// Route: /dashboard/exports
// =============================================================================

import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/Container";
import { BackButton } from "@/components/dashboard/BackButton";
import { ExportCenter } from "@/components/dashboard/exports/ExportCenter";
import { FileSpreadsheet } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ExportsPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Parallel fetch of all entities to power the Export Center
  const [
    projectsRes,
    customersRes,
    workersRes,
    invoicesRes,
    paymentsRes,
    materialsRes,
    labourRes,
    attendanceRes,
    salariesRes,
    expensesRes,
  ] = await Promise.all([
    supabase.from("projects").select("*").is("deleted_at", null).order("created_at", { ascending: false }),
    supabase.from("customers").select("*").is("deleted_at", null).order("name", { ascending: true }),
    supabase.from("workers").select("*").is("deleted_at", null).order("name", { ascending: true }),
    supabase.from("invoices").select("*").is("deleted_at", null).order("date", { ascending: false }),
    supabase.from("payments").select("*").is("deleted_at", null).order("date", { ascending: false }),
    supabase.from("materials").select("*").is("deleted_at", null).order("date", { ascending: false }),
    supabase.from("labour").select("*").is("deleted_at", null).order("date", { ascending: false }),
    supabase.from("attendance").select("*").is("deleted_at", null).order("attendance_date", { ascending: false }),
    supabase.from("salaries").select("*").is("deleted_at", null).order("month", { ascending: false }),
    supabase.from("expenses").select("*").is("deleted_at", null).order("date", { ascending: false }),
  ]);

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="border-b border-slate-200 bg-white py-6">
        <Container size="default">
          <div className="space-y-3">
            <BackButton href="/dashboard" label="Back to Dashboard" />

            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-brand-navy-900 text-white flex items-center justify-center shadow-xs">
                <FileSpreadsheet className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  Export Center
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Download complete business data or export individual modules.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </div>

      {/* Main Content */}
      <Container size="default">
        <ExportCenter
          projects={projectsRes.data || []}
          customers={customersRes.data || []}
          workers={workersRes.data || []}
          invoices={invoicesRes.data || []}
          payments={paymentsRes.data || []}
          materials={materialsRes.data || []}
          labourRecords={labourRes.data || []}
          attendanceRecords={attendanceRes.data || []}
          salaries={salariesRes.data || []}
          expenses={expensesRes.data || []}
        />
      </Container>
    </div>
  );
}
