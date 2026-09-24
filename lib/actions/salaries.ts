"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface SalaryFormData {
  id?: string;
  employee_name: string;
  project_id?: string | null;
  month: string; // YYYY-MM
  basic_salary: number;
  bonus: number;
  advance: number;
  other_deduction: number;
  payment_status: "PAID" | "PENDING";
  payment_date?: string | null;
  notes?: string | null;
}

export async function saveSalary(formData: SalaryFormData) {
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

  if (!formData.employee_name?.trim()) {
    return { success: false, error: "Employee name is required." };
  }

  if (!formData.month?.trim()) {
    return { success: false, error: "Salary month (YYYY-MM) is required." };
  }

  const basic = Number(formData.basic_salary) || 0;
  const bonus = Number(formData.bonus) || 0;
  const advance = Number(formData.advance) || 0;
  const deduction = Number(formData.other_deduction) || 0;

  if (basic < 0 || bonus < 0 || advance < 0 || deduction < 0) {
    return { success: false, error: "Salary components cannot be negative." };
  }

  try {
    if (formData.id) {
      // Update
      const { error } = await supabase
        .from("salaries")
        .update({
          employee_name: formData.employee_name.trim(),
          project_id: formData.project_id || null,
          month: formData.month.trim(),
          basic_salary: basic,
          bonus: bonus,
          advance: advance,
          other_deduction: deduction,
          payment_status: formData.payment_status || "PENDING",
          payment_date: formData.payment_date || null,
          notes: formData.notes?.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", formData.id)
        .eq("company_id", member.company_id);

      if (error) throw error;
    } else {
      // Create
      const { error } = await supabase.from("salaries").insert({
        company_id: member.company_id,
        employee_name: formData.employee_name.trim(),
        project_id: formData.project_id || null,
        month: formData.month.trim(),
        basic_salary: basic,
        bonus: bonus,
        advance: advance,
        other_deduction: deduction,
        payment_status: formData.payment_status || "PENDING",
        payment_date: formData.payment_date || null,
        notes: formData.notes?.trim() || null,
      });

      if (error) throw error;
    }

    revalidatePath("/dashboard/salaries");
    revalidatePath("/dashboard/projects");
    if (formData.project_id) {
      revalidatePath(`/dashboard/projects/${formData.project_id}`);
    }
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to save salary record." };
  }
}

export async function deleteSalary(salaryId: string, projectId?: string) {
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
      .from("salaries")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", salaryId)
      .eq("company_id", member.company_id);

    if (error) throw error;

    revalidatePath("/dashboard/salaries");
    revalidatePath("/dashboard/projects");
    if (projectId) {
      revalidatePath(`/dashboard/projects/${projectId}`);
    }
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to archive salary record." };
  }
}
