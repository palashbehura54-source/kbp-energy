"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { InvoiceStatus } from "@/types/dashboard";

export interface InvoiceFormData {
  id?: string;
  invoice_number: string;
  date: string;
  customer_id: string;
  project_id?: string | null;
  description?: string | null;
  subtotal: number;
  gst_amount: number;
  total_amount: number;
  due_date?: string | null;
  notes?: string | null;
}

export async function saveInvoice(formData: InvoiceFormData) {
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

  if (!formData.invoice_number?.trim()) {
    return { success: false, error: "Invoice number is required." };
  }

  if (!formData.customer_id?.trim()) {
    return { success: false, error: "Customer selection is required." };
  }

  const subtotal = Number(formData.subtotal);
  const gst_amount = Number(formData.gst_amount);
  let total_amount = Number(formData.total_amount);

  if (isNaN(subtotal) || subtotal < 0 || isNaN(gst_amount) || gst_amount < 0) {
    return { success: false, error: "Subtotal and GST amounts cannot be negative." };
  }

  if (isNaN(total_amount) || total_amount <= 0) {
    total_amount = subtotal + gst_amount;
  }

  if (total_amount <= 0) {
    return { success: false, error: "Total invoice amount must be greater than zero." };
  }

  try {
    if (formData.id) {
      // Update
      const { error } = await supabase
        .from("invoices")
        .update({
          invoice_number: formData.invoice_number.trim(),
          date: formData.date || new Date().toISOString().split("T")[0],
          customer_id: formData.customer_id,
          project_id: formData.project_id || null,
          description: formData.description?.trim() || null,
          subtotal,
          gst_amount,
          total_amount,
          due_date: formData.due_date || null,
          notes: formData.notes?.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", formData.id)
        .eq("company_id", member.company_id);

      if (error) throw error;
    } else {
      // Create
      const { error } = await supabase.from("invoices").insert({
        company_id: member.company_id,
        invoice_number: formData.invoice_number.trim(),
        date: formData.date || new Date().toISOString().split("T")[0],
        customer_id: formData.customer_id,
        project_id: formData.project_id || null,
        description: formData.description?.trim() || null,
        subtotal,
        gst_amount,
        total_amount,
        due_date: formData.due_date || null,
        notes: formData.notes?.trim() || null,
      });

      if (error) throw error;
    }

    revalidatePath("/dashboard/invoices");
    revalidatePath("/dashboard/payments");
    revalidatePath("/dashboard/projects");
    if (formData.project_id) {
      revalidatePath(`/dashboard/projects/${formData.project_id}`);
    }
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to save invoice record.",
    };
  }
}

export async function deleteInvoice(invoiceId: string, projectId?: string) {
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
    // Check if there are active payments linked to this invoice
    const { data: linkedPayments } = await supabase
      .from("payments")
      .select("id")
      .eq("invoice_id", invoiceId)
      .is("deleted_at", null);

    if (linkedPayments && linkedPayments.length > 0) {
      return {
        success: false,
        error: `Cannot delete invoice because it has ${linkedPayments.length} linked payment record(s). Delete or reassign the payments first.`,
      };
    }

    const { error } = await supabase
      .from("invoices")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", invoiceId)
      .eq("company_id", member.company_id);

    if (error) throw error;

    revalidatePath("/dashboard/invoices");
    revalidatePath("/dashboard/payments");
    revalidatePath("/dashboard/projects");
    if (projectId) {
      revalidatePath(`/dashboard/projects/${projectId}`);
    }
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to archive invoice record.",
    };
  }
}
