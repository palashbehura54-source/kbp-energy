"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface MaterialFormData {
  id?: string;
  project_id: string;
  name: string;
  category_id?: string | null;
  quantity: number;
  unit: string;
  rate: number;
  supplier?: string | null;
  payment_status: "PAID" | "PENDING" | "PARTIALLY PAID";
  date: string;
  notes?: string | null;
}

export async function saveMaterial(formData: MaterialFormData) {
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
    return { success: false, error: "Material name is required." };
  }

  if (!formData.project_id) {
    return { success: false, error: "Project selection is required." };
  }

  const qty = Number(formData.quantity);
  const rate = Number(formData.rate);

  if (isNaN(qty) || qty <= 0) {
    return { success: false, error: "Quantity must be greater than zero." };
  }

  if (isNaN(rate) || rate < 0) {
    return { success: false, error: "Unit rate must be zero or positive." };
  }

  try {
    if (formData.id) {
      // Update
      const { error } = await supabase
        .from("materials")
        .update({
          project_id: formData.project_id,
          name: formData.name.trim(),
          category_id: formData.category_id || null,
          quantity: qty,
          unit: formData.unit?.trim() || "Nos",
          rate: rate,
          supplier: formData.supplier?.trim() || null,
          payment_status: formData.payment_status || "PENDING",
          date: formData.date || new Date().toISOString().split("T")[0],
          notes: formData.notes?.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", formData.id)
        .eq("company_id", member.company_id);

      if (error) throw error;
    } else {
      // Create
      const { error } = await supabase.from("materials").insert({
        company_id: member.company_id,
        project_id: formData.project_id,
        name: formData.name.trim(),
        category_id: formData.category_id || null,
        quantity: qty,
        unit: formData.unit?.trim() || "Nos",
        rate: rate,
        supplier: formData.supplier?.trim() || null,
        payment_status: formData.payment_status || "PENDING",
        date: formData.date || new Date().toISOString().split("T")[0],
        notes: formData.notes?.trim() || null,
      });

      if (error) throw error;
    }

    revalidatePath("/dashboard/materials");
    revalidatePath("/dashboard/projects");
    revalidatePath(`/dashboard/projects/${formData.project_id}`);
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to save material." };
  }
}

export async function deleteMaterial(materialId: string, projectId?: string) {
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
      .from("materials")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", materialId)
      .eq("company_id", member.company_id);

    if (error) throw error;

    revalidatePath("/dashboard/materials");
    revalidatePath("/dashboard/projects");
    if (projectId) {
      revalidatePath(`/dashboard/projects/${projectId}`);
    }
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to archive material." };
  }
}
