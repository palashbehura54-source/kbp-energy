"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface ProjectFormData {
  id?: string;
  name: string;
  customer_id?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  status: "ONGOING" | "COMPLETED" | "PENDING" | "ON_HOLD" | "CANCELLED";
  contract_amount: number;
}

export async function saveProject(formData: ProjectFormData) {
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
    return { success: false, error: "Project name is required." };
  }

  const contractAmt = Number(formData.contract_amount);
  if (isNaN(contractAmt) || contractAmt < 0) {
    return { success: false, error: "Contract amount must be a positive number or zero." };
  }

  // Normalize status for schema compatibility ('ONGOING', 'COMPLETED', 'PENDING')
  let normalizedStatus = formData.status;
  if (normalizedStatus === "ON_HOLD" || (normalizedStatus as string) === "ACTIVE") {
    normalizedStatus = "ONGOING";
  }

  try {
    if (formData.id) {
      // Update
      const { error } = await supabase
        .from("projects")
        .update({
          name: formData.name.trim(),
          customer_id: formData.customer_id || null,
          start_date: formData.start_date || null,
          end_date: formData.end_date || null,
          status: normalizedStatus,
          contract_amount: contractAmt,
          updated_at: new Date().toISOString(),
        })
        .eq("id", formData.id)
        .eq("company_id", member.company_id);

      if (error) throw error;
    } else {
      // Create
      const { error } = await supabase.from("projects").insert({
        company_id: member.company_id,
        name: formData.name.trim(),
        customer_id: formData.customer_id || null,
        start_date: formData.start_date || null,
        end_date: formData.end_date || null,
        status: normalizedStatus,
        contract_amount: contractAmt,
      });

      if (error) throw error;
    }

    revalidatePath("/dashboard/projects");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to save project." };
  }
}

export async function deleteProject(projectId: string) {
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
      .from("projects")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", projectId)
      .eq("company_id", member.company_id);

    if (error) throw error;

    revalidatePath("/dashboard/projects");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to archive project." };
  }
}
