import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/Container";
import { WorkerList } from "@/components/dashboard/workers/WorkerList";
import { BackButton } from "@/components/dashboard/BackButton";
import { HardHat } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function WorkersPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Parallel fetch workers and attendance aggregates
  const [workersRes, attendanceRes] = await Promise.all([
    supabase
      .from("workers")
      .select("*")
      .is("deleted_at", null)
      .order("name", { ascending: true }),
    supabase.from("attendance").select("worker_id, status").is("deleted_at", null),
  ]);

  const rawWorkers = workersRes.data || [];
  const rawAttendance = attendanceRes.data || [];

  const presentMap: Record<string, number> = {};
  const absentMap: Record<string, number> = {};

  for (const a of rawAttendance) {
    if (a.status === "Present" || a.status === "Half Day") {
      presentMap[a.worker_id] = (presentMap[a.worker_id] || 0) + 1;
    } else if (a.status === "Absent") {
      absentMap[a.worker_id] = (absentMap[a.worker_id] || 0) + 1;
    }
  }

  const workersWithAttendance = rawWorkers.map((w) => ({
    ...w,
    present_count: presentMap[w.id] || 0,
    absent_count: absentMap[w.id] || 0,
  }));

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 bg-white py-6">
        <Container size="default">
          <div className="space-y-3">
            <BackButton href="/dashboard" label="Back to Dashboard" />

            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-brand-navy-900 text-white flex items-center justify-center shadow-xs">
                <HardHat className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  Site Labourers &amp; Worker Directory
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Physical employees, default daily wage rates, and active roster management.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </div>

      <Container size="default">
        <WorkerList initialWorkers={workersWithAttendance} />
      </Container>
    </div>
  );
}
