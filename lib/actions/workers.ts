"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface WorkerFormData {
  id?: string;
  name: string;
  phone?: string | null;
  worker_type: string;
  default_daily_rate: number;
  notes?: string | null;
  active?: boolean;
}

export async function saveWorker(formData: WorkerFormData) {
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

  if (!formData.name?.trim()) {
    return { success: false, error: "Worker name is required." };
  }

  const dailyRate = Number(formData.default_daily_rate);
  if (isNaN(dailyRate) || dailyRate < 0) {
    return { success: false, error: "Daily rate must be a positive number or zero." };
  }

  try {
    if (formData.id) {
      // Update
      const { error } = await supabase
        .from("workers")
        .update({
          name: formData.name.trim(),
          phone: formData.phone?.trim() || null,
          worker_type: formData.worker_type?.trim() || "Labourer",
          default_daily_rate: dailyRate,
          notes: formData.notes?.trim() || null,
          active: formData.active !== undefined ? formData.active : true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", formData.id)
        .eq("company_id", member.company_id);

      if (error) throw error;
    } else {
      // Create
      const { error } = await supabase.from("workers").insert({
        company_id: member.company_id,
        name: formData.name.trim(),
        phone: formData.phone?.trim() || null,
        worker_type: formData.worker_type?.trim() || "Labourer",
        default_daily_rate: dailyRate,
        notes: formData.notes?.trim() || null,
        active: formData.active !== undefined ? formData.active : true,
      });

      if (error) throw error;
    }

    revalidatePath("/dashboard/workers");
    revalidatePath("/dashboard/attendance");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to save worker." };
  }
}

export async function toggleWorkerActive(workerId: string, currentActive: boolean) {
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
      .from("workers")
      .update({
        active: !currentActive,
        updated_at: new Date().toISOString(),
      })
      .eq("id", workerId)
      .eq("company_id", member.company_id);

    if (error) throw error;

    revalidatePath("/dashboard/workers");
    revalidatePath("/dashboard/attendance");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to toggle worker status." };
  }
}

export async function deleteWorker(workerId: string) {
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
      .from("workers")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", workerId)
      .eq("company_id", member.company_id);

    if (error) throw error;

    revalidatePath("/dashboard/workers");
    revalidatePath("/dashboard/attendance");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to archive worker." };
  }
}
