import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/Container";
import { LabourList } from "@/components/dashboard/labour/LabourList";
import { BackButton } from "@/components/dashboard/BackButton";
import { Users } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function LabourPage({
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

  // Parallel fetch labour, projects, workers
  const [labourRes, projectsRes, workersRes] = await Promise.all([
    supabase
      .from("labour")
      .select("*")
      .is("deleted_at", null)
      .order("date", { ascending: false }),
    supabase
      .from("projects")
      .select("*")
      .is("deleted_at", null)
      .order("name", { ascending: true }),
    supabase
      .from("workers")
      .select("*")
      .is("deleted_at", null)
      .order("name", { ascending: true }),
  ]);

  const labour = labourRes.data || [];
  const projects = projectsRes.data || [];
  const workers = workersRes.data || [];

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
                <Users className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  Labour Wages &amp; Liabilities
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Track days worked, daily rates, gross project labour costs, worker advances, and net balances due.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </div>

      {/* Main Content */}
      <Container size="default">
        <LabourList
          initialLabour={labour}
          projects={projects}
          workers={workers}
          defaultProjectId={defaultProjectId}
        />
      </Container>
    </div>
  );
}
