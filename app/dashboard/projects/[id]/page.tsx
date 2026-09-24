import React from "react";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/Container";
import { ProjectCard } from "@/components/dashboard/ProjectCard";
import { BackButton } from "@/components/dashboard/BackButton";
import { calculateProjectFinancials } from "@/lib/calculations";
import { formatINR, formatDate, getProjectStatusBadge } from "@/lib/formatters";
import { Building2 } from "lucide-react";

export const dynamic = "force-dynamic";

interface ProjectDetailPageProps {
  params: {
    id: string;
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const projectId = params.id;

  // Parallel fetch project details and related records
  const [
    projectRes,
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
      .eq("id", projectId)
      .is("deleted_at", null)
      .maybeSingle(),
    supabase.from("invoices").select("*, customer:customers(*)").eq("project_id", projectId).is("deleted_at", null),
    supabase.from("payments").select("*").is("deleted_at", null),
    supabase.from("materials").select("*, category:categories(*)").eq("project_id", projectId).is("deleted_at", null),
    supabase.from("labour").select("*, worker:workers(*)").eq("project_id", projectId).is("deleted_at", null),
    supabase.from("expenses").select("*, category:categories(*)").eq("project_id", projectId).is("deleted_at", null),
    supabase.from("salaries").select("*").eq("project_id", projectId).is("deleted_at", null),
  ]);

  const rawProject = projectRes.data;
  if (!rawProject) {
    notFound();
  }

  const invoices = invoicesRes.data || [];
  const invoiceIds = new Set(invoices.map((inv) => inv.id));
  const payments = (paymentsRes.data || []).filter(
    (pay) => (pay.invoice_id && invoiceIds.has(pay.invoice_id)) || pay.project_id === projectId
  );
  const materials = materialsRes.data || [];
  const labourRecords = labourRes.data || [];
  const expenses = expensesRes.data || [];
  const salaries = salariesRes.data || [];

  const financials = calculateProjectFinancials(
    rawProject,
    invoices,
    payments,
    materials,
    labourRecords,
    expenses,
    salaries
  );

  const projectWithFinancials = {
    ...rawProject,
    financials,
    invoices,
    payments,
    materials,
    labourRecords,
    expenses,
    salaries,
  };

  const statusBadge = getProjectStatusBadge(rawProject.status);
  const customerName =
    rawProject.customer?.company_name ||
    rawProject.customer?.name ||
    "Independent Client";

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="border-b border-slate-200 bg-white py-6">
        <Container size="default">
          <div className="space-y-3">
            <BackButton href="/dashboard/projects" label="Back to Projects" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="h-12 w-12 rounded-xl bg-brand-navy-900 text-white flex items-center justify-center shadow-xs mt-0.5">
                  <Building2 className="h-6 w-6 text-emerald-400" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                      {rawProject.name}
                    </h1>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusBadge.className}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${statusBadge.dotColor}`} />
                      {statusBadge.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Client: <span className="font-semibold text-slate-700">{customerName}</span>
                    {(rawProject.start_date || rawProject.end_date) && (
                      <span className="ml-3">
                        Timeline: {formatDate(rawProject.start_date)} → {formatDate(rawProject.end_date)}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-2 text-right">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                    Contract Value
                  </span>
                  <span className="text-base sm:text-lg font-bold text-slate-900">
                    {formatINR(financials.contractAmount)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </div>

      {/* Main Workspace Area */}
      <Container size="default">
        <ProjectCard project={projectWithFinancials} defaultExpanded={true} />
      </Container>
    </div>
  );
}
