"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface PaymentFormData {
  id?: string;
  date: string;
  invoice_id?: string | null;
  customer_id: string;
  project_id?: string | null;
  amount: number;
  payment_method: string;
  reference_number?: string | null;
  notes?: string | null;
}

export async function savePayment(formData: PaymentFormData) {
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

  const amt = Number(formData.amount);
  if (isNaN(amt) || amt <= 0) {
    return { success: false, error: "Payment amount must be greater than zero." };
  }

  let finalCustomerId = formData.customer_id;
  let finalProjectId = formData.project_id || null;

  // If invoice_id is selected, get customer_id and project_id from invoice if missing, and check remaining balance
  if (formData.invoice_id) {
    const { data: inv } = await supabase
      .from("invoices")
      .select("customer_id, project_id, total_amount")
      .eq("id", formData.invoice_id)
      .eq("company_id", member.company_id)
      .single();

    if (inv) {
      if (!finalCustomerId) finalCustomerId = inv.customer_id;
      if (!finalProjectId) finalProjectId = inv.project_id;

      // Check existing payments on this invoice
      const { data: otherPayments } = await supabase
        .from("payments")
        .select("id, amount")
        .eq("invoice_id", formData.invoice_id)
        .is("deleted_at", null);

      const alreadyPaid = (otherPayments || [])
        .filter((p) => !formData.id || p.id !== formData.id)
        .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

      const remainingBalance =
        Math.round((Number(inv.total_amount) - alreadyPaid) * 100) / 100;

      if (amt > remainingBalance + 0.01) {
        return {
          success: false,
          error: `Payment amount (₹${amt.toLocaleString("en-IN")}) exceeds remaining invoice balance of ₹${remainingBalance.toLocaleString("en-IN")}.`,
        };
      }
    }
  }

  if (!finalCustomerId) {
    return { success: false, error: "Customer selection is required." };
  }

  try {
    if (formData.id) {
      // Update
      const { error } = await supabase
        .from("payments")
        .update({
          date: formData.date || new Date().toISOString().split("T")[0],
          invoice_id: formData.invoice_id || null,
          customer_id: finalCustomerId,
          project_id: finalProjectId,
          amount: amt,
          payment_method: formData.payment_method || "Bank Transfer",
          reference_number: formData.reference_number?.trim() || null,
          notes: formData.notes?.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", formData.id)
        .eq("company_id", member.company_id);

      if (error) throw error;
    } else {
      // Create
      const { error } = await supabase.from("payments").insert({
        company_id: member.company_id,
        date: formData.date || new Date().toISOString().split("T")[0],
        invoice_id: formData.invoice_id || null,
        customer_id: finalCustomerId,
        project_id: finalProjectId,
        amount: amt,
        payment_method: formData.payment_method || "Bank Transfer",
        reference_number: formData.reference_number?.trim() || null,
        notes: formData.notes?.trim() || null,
      });

      if (error) throw error;
    }

    revalidatePath("/dashboard/payments");
    revalidatePath("/dashboard/invoices");
    revalidatePath("/dashboard/projects");
    if (finalProjectId) {
      revalidatePath(`/dashboard/projects/${finalProjectId}`);
    }
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to save payment record.",
    };
  }
}

export async function deletePayment(
  paymentId: string,
  projectId?: string | null,
  invoiceId?: string | null
) {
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
      .from("payments")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", paymentId)
      .eq("company_id", member.company_id);

    if (error) throw error;

    revalidatePath("/dashboard/payments");
    revalidatePath("/dashboard/invoices");
    revalidatePath("/dashboard/projects");
    if (projectId) {
      revalidatePath(`/dashboard/projects/${projectId}`);
    }
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to archive payment record.",
    };
  }
}
