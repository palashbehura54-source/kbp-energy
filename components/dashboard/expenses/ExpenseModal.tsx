"use client";

import React, { useState, useEffect } from "react";
import { ExpenseRecord, ExpenseType, Project } from "@/types/dashboard";
import { saveExpense, ExpenseFormData } from "@/lib/actions/expenses";
import { formatINR } from "@/lib/formatters";
import { X, Loader2, Receipt, HelpCircle } from "lucide-react";

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  expense?: ExpenseRecord | null;
  projects: Project[];
  defaultProjectId?: string | null;
  onSuccess?: () => void;
}

export function ExpenseModal({
  isOpen,
  onClose,
  expense,
  projects,
  defaultProjectId,
  onSuccess,
}: ExpenseModalProps) {
  const [formData, setFormData] = useState<ExpenseFormData>({
    date: new Date().toISOString().split("T")[0],
    expense_type: "OTHER",
    project_id: defaultProjectId || null,
    description: "",
    amount: 0,
    paid_by: "",
    payment_method: "Cash",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (expense) {
      setFormData({
        id: expense.id,
        date: expense.date || new Date().toISOString().split("T")[0],
        expense_type: expense.expense_type || "OTHER",
        project_id: expense.project_id || null,
        description: expense.description || "",
        amount: Number(expense.amount) || 0,
        paid_by: expense.paid_by || "",
        payment_method: expense.payment_method || "Cash",
        notes: expense.notes || "",
      });
    } else {
      setFormData({
        date: new Date().toISOString().split("T")[0],
        expense_type: "OTHER",
        project_id: defaultProjectId || null,
        description: "",
        amount: 0,
        paid_by: "",
        payment_method: "Cash",
        notes: "",
      });
    }
    setError(null);
  }, [expense, isOpen, defaultProjectId]);

  if (!isOpen) return null;

  const isProjectAllocated = !!formData.project_id;
  const targetProject = projects.find((p) => p.id === formData.project_id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description.trim()) {
      setError("Please provide a description for the expense.");
      return;
    }

    if (Number(formData.amount) <= 0) {
      setError("Expense amount must be greater than 0.");
      return;
    }

    setLoading(true);
    setError(null);

    const res = await saveExpense({
      ...formData,
      project_id: formData.project_id ? formData.project_id : null,
    });
    setLoading(false);

    if (res.success) {
      if (onSuccess) onSuccess();
      onClose();
    } else {
      setError(res.error || "Failed to save expense record.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-brand-navy-900 text-white">
              <Receipt className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {expense ? "Edit Expense / Support Cost" : "Log Expense / Support Cost"}
              </h3>
              <p className="text-[11px] text-slate-500">
                Classify as project-direct or company-level operational expense.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          {error && (
            <div className="p-3 text-xs bg-red-50 border border-red-200 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          {/* Allocation Scope */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Cost Allocation Scope <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.project_id || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  project_id: e.target.value === "" ? null : e.target.value,
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-white font-medium"
            >
              <option value="">🏢 Company Overhead (Not assigned to any project)</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  ⚡ Project Direct: {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Classification & Amount */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Cost Classification <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.expense_type}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    expense_type: e.target.value as ExpenseType,
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-white font-medium"
              >
                <option value="LABOUR_TRANSPORTATION">Labour Transportation / Vehicle</option>
                <option value="LABOUR_FOOD">Labour Food / Refreshments</option>
                <option value="LABOUR_ACCOMMODATION">Labour Accommodation / Room</option>
                <option value="OTHER">Other Expense / Supplies</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Amount (₹) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={formData.amount}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    amount: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none font-bold"
              />
            </div>
          </div>

          {/* Allocation Dynamic Helper Box */}
          <div
            className={`p-3 rounded-xl border text-xs ${
              isProjectAllocated
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-slate-50 border-slate-200 text-slate-700"
            }`}
          >
            <div className="font-semibold flex items-center gap-1.5">
              <HelpCircle className="h-3.5 w-3.5" />
              <span>
                {isProjectAllocated
                  ? `Allocated directly to: ${targetProject?.name || "Project"}`
                  : "Company Overhead (Unallocated)"}
              </span>
            </div>
            <p className="text-[11px] mt-0.5 opacity-90">
              {isProjectAllocated
                ? `Will be added to ${targetProject?.name}'s direct project cost and reduce its estimated profit.`
                : "Will be tracked under General Company Overheads and will NOT be deducted from individual project profit calculations."}
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Description / Particulars <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Site team lunch & refreshments"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Paid By / Person</label>
              <input
                type="text"
                placeholder="e.g. Site Engineer / Office Petty Cash"
                value={formData.paid_by || ""}
                onChange={(e) => setFormData({ ...formData, paid_by: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Payment Method</label>
              <select
                value={formData.payment_method}
                onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-white font-medium"
              >
                <option value="Cash">Cash</option>
                <option value="UPI / Online">UPI / Online</option>
                <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                <option value="Cheque">Cheque</option>
                <option value="Credit Card">Credit Card</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Date of Expense</label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Voucher / Bill Ref</label>
              <input
                type="text"
                placeholder="Bill # or receipt reference"
                value={formData.notes || ""}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-brand-navy-900 text-white text-xs font-semibold hover:bg-brand-navy-800 flex items-center gap-1.5 shadow-sm disabled:opacity-50"
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{expense ? "Save Changes" : "Save Expense"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
