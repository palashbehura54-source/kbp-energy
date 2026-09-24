"use client";

import React, { useState, useEffect } from "react";
import { Invoice, Project, Customer } from "@/types/dashboard";
import { saveInvoice, InvoiceFormData } from "@/lib/actions/invoices";
import { formatINR } from "@/lib/formatters";
import { X, Loader2, FileText, Calculator } from "lucide-react";

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice?: Invoice | null;
  projects: Project[];
  customers: Customer[];
  defaultProjectId?: string;
  defaultCustomerId?: string;
  onSuccess?: () => void;
}

export function InvoiceModal({
  isOpen,
  onClose,
  invoice,
  projects,
  customers,
  defaultProjectId,
  defaultCustomerId,
  onSuccess,
}: InvoiceModalProps) {
  const [formData, setFormData] = useState<InvoiceFormData>({
    invoice_number: "",
    customer_id: defaultCustomerId || (customers[0]?.id || ""),
    project_id: defaultProjectId || "",
    date: new Date().toISOString().split("T")[0],
    due_date: "",
    subtotal: 0,
    gst_amount: 0,
    total_amount: 0,
    description: "",
    notes: "",
  });

  const [gstPreset, setGstPreset] = useState<number | "custom">(18);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (invoice) {
      setFormData({
        id: invoice.id,
        invoice_number: invoice.invoice_number || "",
        customer_id: invoice.customer_id || "",
        project_id: invoice.project_id || "",
        date: invoice.date || new Date().toISOString().split("T")[0],
        due_date: invoice.due_date || "",
        subtotal: Number(invoice.subtotal) || 0,
        gst_amount: Number(invoice.gst_amount) || 0,
        total_amount: Number(invoice.total_amount) || 0,
        description: invoice.description || "",
        notes: invoice.notes || "",
      });
      setGstPreset("custom");
    } else {
      const today = new Date();
      const dueDate = new Date();
      dueDate.setDate(today.getDate() + 15);

      setFormData({
        invoice_number: `INV-${Date.now().toString().slice(-6)}`,
        customer_id: defaultCustomerId || (customers[0]?.id || ""),
        project_id: defaultProjectId || "",
        date: today.toISOString().split("T")[0],
        due_date: dueDate.toISOString().split("T")[0],
        subtotal: 0,
        gst_amount: 0,
        total_amount: 0,
        description: "",
        notes: "",
      });
      setGstPreset(18);
    }
    setError(null);
  }, [invoice, isOpen, projects, customers, defaultProjectId, defaultCustomerId]);

  if (!isOpen) return null;

  const handleSubtotalChange = (val: number) => {
    const sub = Math.max(0, val);
    let gst = formData.gst_amount;
    if (gstPreset !== "custom") {
      gst = Math.round(sub * (gstPreset / 100) * 100) / 100;
    }
    const total = Math.round((sub + gst) * 100) / 100;
    setFormData((prev) => ({
      ...prev,
      subtotal: sub,
      gst_amount: gst,
      total_amount: total,
    }));
  };

  const handleGstPresetChange = (pct: number | "custom") => {
    setGstPreset(pct);
    if (pct !== "custom") {
      const gst = Math.round(formData.subtotal * (pct / 100) * 100) / 100;
      const total = Math.round((formData.subtotal + gst) * 100) / 100;
      setFormData((prev) => ({
        ...prev,
        gst_amount: gst,
        total_amount: total,
      }));
    }
  };

  const handleGstAmountChange = (val: number) => {
    const gst = Math.max(0, val);
    setGstPreset("custom");
    const total = Math.round((formData.subtotal + gst) * 100) / 100;
    setFormData((prev) => ({
      ...prev,
      gst_amount: gst,
      total_amount: total,
    }));
  };

  const handleProjectSelect = (projId: string) => {
    const selectedProj = projects.find((p) => p.id === projId);
    setFormData((prev) => ({
      ...prev,
      project_id: projId,
      customer_id: selectedProj?.customer_id || prev.customer_id,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.invoice_number.trim()) {
      setError("Invoice number is required.");
      return;
    }
    if (!formData.customer_id) {
      setError("Please select a customer.");
      return;
    }
    if (formData.total_amount <= 0) {
      setError("Total invoice amount must be greater than zero.");
      return;
    }

    setLoading(true);
    try {
      const res = await saveInvoice(formData);
      if (res.success) {
        onSuccess?.();
        onClose();
      } else {
        setError(res.error || "Failed to save invoice.");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">
                {invoice ? "Edit Invoice" : "Create New Invoice"}
              </h2>
              <p className="text-xs text-slate-400">
                {invoice
                  ? `Update details for #${invoice.invoice_number}`
                  : "Issue a commercial or project invoice"}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Invoice Number */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Invoice Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.invoice_number}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, invoice_number: e.target.value }))
                }
                placeholder="e.g. INV-2026-001"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
              />
            </div>

            {/* Project Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Associated Project (Optional)
              </label>
              <select
                value={formData.project_id || ""}
                onChange={(e) => handleProjectSelect(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
              >
                <option value="">-- Standalone / General Invoice --</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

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

            {/* Invoice Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Invoice Date <span className="text-rose-500">*</span>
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

            {/* Due Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Payment Due Date
              </label>
              <input
                type="date"
                value={formData.due_date || ""}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, due_date: e.target.value }))
                }
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Description / Purpose
              </label>
              <input
                type="text"
                value={formData.description || ""}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="e.g. Milestone 1 - Solar Inverter Supply & Setup"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
              />
            </div>
          </div>

          {/* Pricing & GST Calculation Section */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <Calculator className="h-4 w-4 text-emerald-600" />
              <span>Amounts & Tax Breakdown</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Subtotal */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Taxable Subtotal (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.subtotal || ""}
                  onChange={(e) => handleSubtotalChange(parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                  className="w-full px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
                />
              </div>

              {/* GST Preset Buttons & Amount */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  GST Rate
                </label>
                <div className="flex items-center gap-1">
                  {[0, 5, 12, 18].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => handleGstPresetChange(pct)}
                      className={`px-2 py-1 text-[11px] font-semibold rounded-md border transition-all ${
                        gstPreset === pct
                          ? "bg-brand-navy-900 text-white border-brand-navy-900"
                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>

              {/* GST Amount */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  GST Amount (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.gst_amount || ""}
                  onChange={(e) => handleGstAmountChange(parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                  className="w-full px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
                />
              </div>
            </div>

            {/* Total Highlight */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-200">
              <span className="text-xs font-semibold text-slate-600">Total Invoice Amount:</span>
              <span className="text-base font-bold text-slate-900">
                {formatINR(formData.total_amount)}
              </span>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Internal Notes / Payment Terms
            </label>
            <textarea
              rows={2}
              value={formData.notes || ""}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder="e.g. Bank details: SBI A/c 12345678, IFSC SBIN0001234"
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
              <span>{invoice ? "Save Changes" : "Create Invoice"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
