"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { ExpenseType } from "@/types/dashboard";

export interface ExpenseFormData {
  id?: string;
  date: string;
  expense_type: ExpenseType;
  project_id?: string | null;
  description: string;
  amount: number;
  paid_by?: string | null;
  payment_method: string;
  notes?: string | null;
}

export async function saveExpense(formData: ExpenseFormData) {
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

  if (!formData.description?.trim()) {
    return { success: false, error: "Expense description is required." };
  }

  const amt = Number(formData.amount);
  if (isNaN(amt) || amt <= 0) {
    return { success: false, error: "Amount must be greater than zero." };
  }

  const validTypes: ExpenseType[] = [
    "LABOUR_TRANSPORTATION",
    "LABOUR_FOOD",
    "LABOUR_ACCOMMODATION",
    "OTHER",
  ];
  if (!validTypes.includes(formData.expense_type)) {
    return { success: false, error: "Invalid expense type classification." };
  }

  try {
    if (formData.id) {
      // Update
      const { error } = await supabase
        .from("expenses")
        .update({
          date: formData.date || new Date().toISOString().split("T")[0],
          expense_type: formData.expense_type,
          project_id: formData.project_id || null,
          description: formData.description.trim(),
          amount: amt,
          paid_by: formData.paid_by?.trim() || null,
          payment_method: formData.payment_method || "Cash",
          notes: formData.notes?.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", formData.id)
        .eq("company_id", member.company_id);

      if (error) throw error;
    } else {
      // Create
      const { error } = await supabase.from("expenses").insert({
        company_id: member.company_id,
        date: formData.date || new Date().toISOString().split("T")[0],
        expense_type: formData.expense_type,
        project_id: formData.project_id || null,
        description: formData.description.trim(),
        amount: amt,
        paid_by: formData.paid_by?.trim() || null,
        payment_method: formData.payment_method || "Cash",
        notes: formData.notes?.trim() || null,
      });

      if (error) throw error;
    }

    revalidatePath("/dashboard/expenses");
    revalidatePath("/dashboard/projects");
    if (formData.project_id) {
      revalidatePath(`/dashboard/projects/${formData.project_id}`);
    }
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to save expense record." };
  }
}

export async function deleteExpense(expenseId: string, projectId?: string) {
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
      .from("expenses")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", expenseId)
      .eq("company_id", member.company_id);

    if (error) throw error;

    revalidatePath("/dashboard/expenses");
    revalidatePath("/dashboard/projects");
    if (projectId) {
      revalidatePath(`/dashboard/projects/${projectId}`);
    }
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to archive expense record." };
  }
}
