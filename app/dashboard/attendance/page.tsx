import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/Container";
import { AttendanceSheet } from "@/components/dashboard/attendance/AttendanceSheet";
import { BackButton } from "@/components/dashboard/BackButton";
import { CalendarCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AttendancePage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch active workers and recent attendance (past 30 days window)
  const past30DaysStr = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  const [workersRes, attendanceRes] = await Promise.all([
    supabase
      .from("workers")
      .select("*")
      .eq("active", true)
      .is("deleted_at", null)
      .order("name", { ascending: true }),
    supabase
      .from("attendance")
      .select("*")
      .gte("attendance_date", past30DaysStr)
      .is("deleted_at", null)
      .order("attendance_date", { ascending: false }),
  ]);

  const activeWorkers = workersRes.data || [];
  const recentAttendance = attendanceRes.data || [];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 bg-white py-6">
        <Container size="default">
          <div className="space-y-3">
            <BackButton href="/dashboard" label="Back to Dashboard" />

            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-brand-navy-900 text-white flex items-center justify-center shadow-xs">
                <CalendarCheck className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  Daily &amp; Batch Worker Attendance
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Record daily physical presence or rapidly log 4–5 days in batch mode after site shifts.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </div>

      <Container size="default">
        <AttendanceSheet
          activeWorkers={activeWorkers}
          initialAttendance={recentAttendance}
        />
      </Container>
    </div>
  );
}
