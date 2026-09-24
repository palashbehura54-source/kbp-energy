import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/Container";
import { SalaryList } from "@/components/dashboard/salaries/SalaryList";
import { BackButton } from "@/components/dashboard/BackButton";
import { Landmark } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SalariesPage({
  searchParams,
}: {
  searchParams?: { project?: string };
}) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Parallel fetch salaries and projects
  const [salariesRes, projectsRes] = await Promise.all([
    supabase
      .from("salaries")
      .select("*")
      .is("deleted_at", null)
      .order("month", { ascending: false }),
    supabase
      .from("projects")
      .select("*")
      .is("deleted_at", null)
      .order("name", { ascending: true }),
  ]);

  const salaries = salariesRes.data || [];
  const projects = projectsRes.data || [];

  const defaultProjectId = searchParams?.project || undefined;

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="border-b border-slate-200 bg-white py-6">
        <Container size="default">
          <div className="space-y-3">
            <BackButton href="/dashboard" label="Back to Dashboard" />

            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-brand-navy-900 text-white flex items-center justify-center shadow-xs">
                <Landmark className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  Staff Salaries &amp; Payroll
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Manage employee monthly salaries, bonus/deductions, disbursement status, and optional project cost allocations.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </div>

      {/* Main Content */}
      <Container size="default">
        <SalaryList
          initialSalaries={salaries}
          projects={projects}
          defaultProjectId={defaultProjectId}
        />
      </Container>
    </div>
  );
}
