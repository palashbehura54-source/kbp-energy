"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface AttendanceEntry {
  worker_id: string;
  attendance_date: string; // YYYY-MM-DD
  status: "Present" | "Absent" | "Half Day" | "Leave" | "Holiday";
  notes?: string | null;
}

export async function saveBatchAttendance(entries: AttendanceEntry[]) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized. Please sign in." };
  }

  const { data: member } = await supabase
    .from("company_members")
    .select("company_id")
    .eq("user_id", user.id)
    .single();

  if (!member?.company_id) {
    return { success: false, error: "No company association found." };
  }

  if (!entries || entries.length === 0) {
    return { success: false, error: "No attendance entries to save." };
  }

  try {
    const rowsToUpsert = entries.map((e) => ({
      company_id: member.company_id,
      worker_id: e.worker_id,
      attendance_date: e.attendance_date,
      status: e.status,
      notes: e.notes || null,
      updated_at: new Date().toISOString(),
      deleted_at: null,
    }));

    const { error } = await supabase.from("attendance").upsert(rowsToUpsert, {
      onConflict: "company_id,worker_id,attendance_date",
    });

    if (error) throw error;

    revalidatePath("/dashboard/attendance");
    revalidatePath("/dashboard");
    return { success: true, count: rowsToUpsert.length };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to save attendance." };
  }
}
