import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/Container";
import { ProjectManagementList } from "@/components/dashboard/projects/ProjectManagementList";
import { BackButton } from "@/components/dashboard/BackButton";
import { calculateProjectFinancials } from "@/lib/calculations";
import { Building2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Parallel fetch of projects, customers, and financial records for calculations
  const [
    projectsRes,
    customersRes,
    invoicesRes,
    paymentsRes,
    materialsRes,
    labourRes,
    expensesRes,
    salariesRes,
  ] = await Promise.all([
    supabase
      .from("projects")
      .select("*, customer:customers(*)")
      .is("deleted_at", null)
      .order("created_at", { ascending: false }),
    supabase
      .from("customers")
      .select("*")
      .is("deleted_at", null)
      .order("name", { ascending: true }),
    supabase.from("invoices").select("*").is("deleted_at", null),
    supabase.from("payments").select("*").is("deleted_at", null),
    supabase.from("materials").select("*").is("deleted_at", null),
    supabase.from("labour").select("*").is("deleted_at", null),
    supabase.from("expenses").select("*").is("deleted_at", null),
    supabase.from("salaries").select("*").is("deleted_at", null),
  ]);

  const rawProjects = projectsRes.data || [];
  const customers = customersRes.data || [];
  const rawInvoices = invoicesRes.data || [];
  const rawPayments = paymentsRes.data || [];
  const rawMaterials = materialsRes.data || [];
  const rawLabour = labourRes.data || [];
  const rawExpenses = expensesRes.data || [];
  const rawSalaries = salariesRes.data || [];

  const projectsWithFinancials = rawProjects.map((p) => {
    const projInvoices = rawInvoices.filter((inv) => inv.project_id === p.id);
    const projInvoiceIds = new Set(projInvoices.map((inv) => inv.id));
    const projPayments = rawPayments.filter(
      (pay) => pay.invoice_id && projInvoiceIds.has(pay.invoice_id)
    );
    const projMaterials = rawMaterials.filter((mat) => mat.project_id === p.id);
    const projLabour = rawLabour.filter((lab) => lab.project_id === p.id);
    const projExpenses = rawExpenses.filter((exp) => exp.project_id === p.id);
    const projSalaries = rawSalaries.filter((sal) => sal.project_id === p.id);

    const financials = calculateProjectFinancials(
      p,
      projInvoices,
      projPayments,
      projMaterials,
      projLabour,
      projExpenses,
      projSalaries
    );

    return {
      ...p,
      financials,
      invoices: projInvoices,
      payments: projPayments,
      materials: projMaterials,
      labourRecords: projLabour,
      expenses: projExpenses,
      salaries: projSalaries,
    };
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 bg-white py-6">
        <Container size="default">
          <div className="space-y-3">
            <BackButton href="/dashboard" label="Back to Dashboard" />

            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-brand-navy-900 text-white flex items-center justify-center shadow-xs">
                <Building2 className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  Project Operations &amp; Workspaces
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Manage project contracts, client assignments, start/end dates, and status tracking.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </div>

      <Container size="default">
        <ProjectManagementList
          initialProjects={projectsWithFinancials}
          customers={customers}
        />
      </Container>
    </div>
  );
}
