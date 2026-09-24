"use client";

import React, { useState, useEffect } from "react";
import { Payment, Invoice, Project, Customer } from "@/types/dashboard";
import { savePayment, PaymentFormData } from "@/lib/actions/payments";
import { formatINR } from "@/lib/formatters";
import { X, Loader2, CreditCard, CheckCircle2 } from "lucide-react";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  payment?: Payment | null;
  invoices: Invoice[];
  projects: Project[];
  customers: Customer[];
  defaultInvoiceId?: string;
  defaultCustomerId?: string;
  defaultProjectId?: string;
  defaultAmount?: number;
  onSuccess?: () => void;
}

export function PaymentModal({
  isOpen,
  onClose,
  payment,
  invoices,
  projects,
  customers,
  defaultInvoiceId,
  defaultCustomerId,
  defaultProjectId,
  defaultAmount,
  onSuccess,
}: PaymentModalProps) {
  const [formData, setFormData] = useState<PaymentFormData>({
    date: new Date().toISOString().split("T")[0],
    invoice_id: defaultInvoiceId || "",
    customer_id: defaultCustomerId || (customers[0]?.id || ""),
    project_id: defaultProjectId || "",
    amount: defaultAmount || 0,
    payment_method: "Bank Transfer",
    reference_number: "",
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (payment) {
      setFormData({
        id: payment.id,
        date: payment.date || new Date().toISOString().split("T")[0],
        invoice_id: payment.invoice_id || "",
        customer_id: payment.customer_id || "",
        project_id: payment.project_id || "",
        amount: Number(payment.amount) || 0,
        payment_method: payment.payment_method || "Bank Transfer",
        reference_number: payment.reference_number || "",
        notes: payment.notes || "",
      });
    } else {
      let initCustId = defaultCustomerId || (customers[0]?.id || "");
      let initProjId = defaultProjectId || "";
      let initAmount = defaultAmount || 0;

      if (defaultInvoiceId) {
        const inv = invoices.find((i) => i.id === defaultInvoiceId);
        if (inv) {
          initCustId = inv.customer_id;
          initProjId = inv.project_id || "";
          if (!defaultAmount) {
            initAmount = inv.total_amount;
          }
        }
      }

      setFormData({
        date: new Date().toISOString().split("T")[0],
        invoice_id: defaultInvoiceId || "",
        customer_id: initCustId,
        project_id: initProjId,
        amount: initAmount,
        payment_method: "Bank Transfer",
        reference_number: "",
        notes: "",
      });
    }
    setError(null);
  }, [
    payment,
    isOpen,
    invoices,
    projects,
    customers,
    defaultInvoiceId,
    defaultCustomerId,
    defaultProjectId,
    defaultAmount,
  ]);

  if (!isOpen) return null;

  const handleInvoiceChange = (invId: string) => {
    const inv = invoices.find((i) => i.id === invId);
    if (inv) {
      setFormData((prev) => ({
        ...prev,
        invoice_id: invId,
        customer_id: inv.customer_id,
        project_id: inv.project_id || "",
        amount: prev.amount === 0 ? Number(inv.total_amount) : prev.amount,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        invoice_id: "",
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const amt = Number(formData.amount);
    if (isNaN(amt) || amt <= 0) {
      setError("Payment amount must be greater than zero.");
      return;
    }

    if (!formData.customer_id) {
      setError("Please select a customer.");
      return;
    }

    if (formData.invoice_id) {
      const inv = invoices.find((i) => i.id === formData.invoice_id);
      if (inv) {
        const remaining = inv.balance_due !== undefined ? inv.balance_due : Number(inv.total_amount);
        if (amt > remaining + 0.01) {
          setError(
            `Payment amount (${formatINR(amt)}) cannot exceed remaining invoice balance of ${formatINR(remaining)}.`
          );
          return;
        }
      }
    }

    setLoading(true);
    try {
      const res = await savePayment(formData);
      if (res.success) {
        onSuccess?.();
        onClose();
      } else {
        setError(res.error || "Failed to record payment.");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">
                {payment ? "Edit Payment Record" : "Record Customer Payment"}
              </h2>
              <p className="text-xs text-slate-400">
                {payment
                  ? "Update payment details and bank references"
                  : "Log received cash, bank transfer, or cheque"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 text-xs rounded-lg bg-rose-50 border border-rose-200 text-rose-700">
              {error}
            </div>
          )}

          {/* Linked Invoice Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Apply to Invoice (Optional)
            </label>
            <select
              value={formData.invoice_id || ""}
              onChange={(e) => handleInvoiceChange(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
            >
              <option value="">-- Unlinked Direct Payment / Advance --</option>
              {invoices.map((inv) => {
                const c = customers.find((cust) => cust.id === inv.customer_id);
                return (
                  <option key={inv.id} value={inv.id}>
                    #{inv.invoice_number} — {c?.name || "Client"} ({formatINR(inv.total_amount)})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Customer */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Client / Customer <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={formData.customer_id}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, customer_id: e.target.value }))
                }
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
              >
                <option value="" disabled>
                  Select Customer
                </option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.company_name ? `(${c.company_name})` : ""}
                  </option>
                ))}
              </select>
            </div>

            {/* Project */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Project Link
              </label>
              <select
                value={formData.project_id || ""}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, project_id: e.target.value }))
                }
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
              >
                <option value="">-- General / No Project --</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Payment Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Payment Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, date: e.target.value }))
                }
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
              />
            </div>

            {/* Payment Amount */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Amount Received (₹) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={formData.amount || ""}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    amount: parseFloat(e.target.value) || 0,
                  }))
                }
                placeholder="0.00"
                className="w-full px-3 py-2 text-xs font-bold text-slate-900 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
              />
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Payment Method
              </label>
              <select
                value={formData.payment_method}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, payment_method: e.target.value }))
                }
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
              >
                <option value="Bank Transfer">Bank Transfer (NEFT/RTGS/IMPS)</option>
                <option value="UPI">UPI / QR Code</option>
                <option value="Cheque">Cheque</option>
                <option value="Cash">Cash</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Reference / UTR / Cheque No */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ref / UTR / Cheque #
              </label>
              <input
                type="text"
                value={formData.reference_number || ""}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, reference_number: e.target.value }))
                }
                placeholder="e.g. UTR12345678 or CHQ#987"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Internal Notes
            </label>
            <textarea
              rows={2}
              value={formData.notes || ""}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder="e.g. Cleared into SBI Current Account"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-brand-navy-900 hover:bg-brand-navy-800 rounded-lg shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{payment ? "Save Changes" : "Record Payment"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
