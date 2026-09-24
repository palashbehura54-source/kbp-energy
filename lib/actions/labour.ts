"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface LabourFormData {
  id?: string;
  worker_id: string;
  project_id: string;
  date: string;
  days: number;
  daily_rate: number;
  advance_paid: number;
  notes?: string | null;
}

export async function saveLabour(formData: LabourFormData) {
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

  if (!formData.worker_id) {
    return { success: false, error: "Worker selection is required." };
  }

  if (!formData.project_id) {
    return { success: false, error: "Project selection is required." };
  }

  const days = Number(formData.days);
  const dailyRate = Number(formData.daily_rate);
  const advance = Number(formData.advance_paid) || 0;

  if (isNaN(days) || days <= 0) {
    return { success: false, error: "Days must be greater than zero." };
  }

  if (isNaN(dailyRate) || dailyRate < 0) {
    return { success: false, error: "Daily rate must be zero or positive." };
  }

  if (isNaN(advance) || advance < 0) {
    return { success: false, error: "Advance paid cannot be negative." };
  }

  try {
    if (formData.id) {
      // Update
      const { error } = await supabase
        .from("labour")
        .update({
          worker_id: formData.worker_id,
          project_id: formData.project_id,
          date: formData.date || new Date().toISOString().split("T")[0],
          days: days,
          daily_rate: dailyRate,
          advance_paid: advance,
          notes: formData.notes?.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", formData.id)
        .eq("company_id", member.company_id);

      if (error) throw error;
    } else {
      // Create
      const { error } = await supabase.from("labour").insert({
        company_id: member.company_id,
        worker_id: formData.worker_id,
        project_id: formData.project_id,
        date: formData.date || new Date().toISOString().split("T")[0],
        days: days,
        daily_rate: dailyRate,
        advance_paid: advance,
        notes: formData.notes?.trim() || null,
      });

      if (error) throw error;
    }

    revalidatePath("/dashboard/labour");
    revalidatePath("/dashboard/projects");
    revalidatePath(`/dashboard/projects/${formData.project_id}`);
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to save labour record." };
  }
}

export async function deleteLabour(labourId: string, projectId?: string) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized." };
  }

  const { data: member } = await supabase
    .from("company_members")
    .select("company_id")
    .eq("user_id", user.id)
    .single();

  if (!member?.company_id) {
    return { success: false, error: "Company association missing." };
  }

  try {
    const { error } = await supabase
      .from("labour")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", labourId)
      .eq("company_id", member.company_id);

    if (error) throw error;

    revalidatePath("/dashboard/labour");
    revalidatePath("/dashboard/projects");
    if (projectId) {
      revalidatePath(`/dashboard/projects/${projectId}`);
    }
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to archive labour record." };
  }
}
