"use client";

import React, { useState, useEffect } from "react";
import { SalaryRecord, Project } from "@/types/dashboard";
import { saveSalary, SalaryFormData } from "@/lib/actions/salaries";
import { formatINR } from "@/lib/formatters";
import { X, Loader2, Landmark, HelpCircle, UserCheck } from "lucide-react";

interface SalaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  salary?: SalaryRecord | null;
  projects: Project[];
  defaultProjectId?: string | null;
  onSuccess?: () => void;
}

export function SalaryModal({
  isOpen,
  onClose,
  salary,
  projects,
  defaultProjectId,
  onSuccess,
}: SalaryModalProps) {
  const currentMonthStr = new Date().toISOString().substring(0, 7); // "YYYY-MM"

  const [formData, setFormData] = useState<SalaryFormData>({
    employee_name: "",
    project_id: defaultProjectId || null,
    month: currentMonthStr,
    basic_salary: 0,
    bonus: 0,
    advance: 0,
    other_deduction: 0,
    payment_status: "PENDING",
    payment_date: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (salary) {
      setFormData({
        id: salary.id,
        employee_name: salary.employee_name || "",
        project_id: salary.project_id || null,
        month: salary.month || currentMonthStr,
        basic_salary: Number(salary.basic_salary) || 0,
        bonus: Number(salary.bonus) || 0,
        advance: Number(salary.advance) || 0,
        other_deduction: Number(salary.other_deduction) || 0,
        payment_status: salary.payment_status || "PENDING",
        payment_date: salary.payment_date || "",
        notes: salary.notes || "",
      });
    } else {
      setFormData({
        employee_name: "",
        project_id: defaultProjectId || null,
        month: currentMonthStr,
        basic_salary: 0,
        bonus: 0,
        advance: 0,
        other_deduction: 0,
        payment_status: "PENDING",
        payment_date: "",
        notes: "",
      });
    }
    setError(null);
  }, [salary, isOpen, defaultProjectId, currentMonthStr]);

  if (!isOpen) return null;

  const basic = Number(formData.basic_salary) || 0;
  const bonus = Number(formData.bonus) || 0;
  const advance = Number(formData.advance) || 0;
  const deduction = Number(formData.other_deduction) || 0;

  const netPayable = Math.max(0, basic + bonus - advance - deduction);

  const isProjectAllocated = !!formData.project_id;
  const targetProject = projects.find((p) => p.id === formData.project_id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.employee_name.trim()) {
      setError("Employee / Staff name is required.");
      return;
    }

    if (!formData.month.trim()) {
      setError("Please select the salary month.");
      return;
    }

    if (basic <= 0) {
      setError("Basic salary must be greater than zero.");
      return;
    }

    setLoading(true);
    setError(null);

    const res = await saveSalary({
      ...formData,
      project_id: formData.project_id ? formData.project_id : null,
      payment_date: formData.payment_date ? formData.payment_date : null,
    });
    setLoading(false);

    if (res.success) {
      if (onSuccess) onSuccess();
      onClose();
    } else {
      setError(res.error || "Failed to save salary record.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-brand-navy-900 text-white">
              <Landmark className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {salary ? "Edit Salary Record" : "Process Staff Salary"}
              </h3>
              <p className="text-[11px] text-slate-500">
                Manage monthly payroll with optional project cost allocation.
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Employee / Staff Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Ramesh Kumar (Project Engineer)"
                value={formData.employee_name}
                onChange={(e) =>
                  setFormData({ ...formData, employee_name: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none font-medium"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Salary Month <span className="text-red-500">*</span>
              </label>
              <input
                type="month"
                required
                value={formData.month}
                onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none"
              />
            </div>
          </div>

          {/* Allocation Scope */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Salary Allocation Scope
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
              <option value="">🏢 Company-Level Staff (Office / General Operations)</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  ⚡ Project Allocation: {p.name}
                </option>
              ))}
            </select>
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
                  ? `Allocated to: ${targetProject?.name || "Project"}`
                  : "Company Overhead (Office Salary)"}
              </span>
            </div>
            <p className="text-[11px] mt-0.5 opacity-90">
              {isProjectAllocated
                ? `Will be included directly in ${targetProject?.name}'s cost calculation and will reduce project profit.`
                : "Remains in Company Costs and is strictly excluded from individual project profit calculations."}
            </p>
          </div>

          {/* Salary Breakdown Inputs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Basic (₹) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                step="1"
                required
                value={formData.basic_salary}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    basic_salary: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full px-2.5 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none font-medium"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Bonus (₹)</label>
              <input
                type="number"
                min="0"
                step="1"
                value={formData.bonus}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    bonus: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full px-2.5 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none font-medium text-emerald-600"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Advance (₹)</label>
              <input
                type="number"
                min="0"
                step="1"
                value={formData.advance}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    advance: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full px-2.5 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none font-medium text-amber-600"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Deduction (₹)</label>
              <input
                type="number"
                min="0"
                step="1"
                value={formData.other_deduction}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    other_deduction: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full px-2.5 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none font-medium text-red-600"
              />
            </div>
          </div>

          {/* Real-time Net Payable Panel */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1.5 text-xs">
            <div className="flex justify-between items-center text-slate-600">
              <span>Gross Earnings (Basic + Bonus):</span>
              <span className="font-semibold text-slate-800">
                {formatINR(basic + bonus)}
              </span>
            </div>
            <div className="flex justify-between items-center text-slate-600">
              <span>Total Deductions (Advance + Other):</span>
              <span className="font-semibold text-red-700">
                - {formatINR(advance + deduction)}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between items-center font-bold">
              <span className="text-slate-900">Net Salary Payable:</span>
              <span className="text-emerald-700 text-sm">{formatINR(netPayable)}</span>
            </div>
          </div>

          {/* Payment Status & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Disbursement Status
              </label>
              <select
                value={formData.payment_status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    payment_status: e.target.value as "PAID" | "PENDING",
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-white font-medium"
              >
                <option value="PENDING">Pending Payment</option>
                <option value="PAID">Disbursed / Paid</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Disbursement Date
              </label>
              <input
                type="date"
                value={formData.payment_date || ""}
                onChange={(e) =>
                  setFormData({ ...formData, payment_date: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Notes / Remarks</label>
            <input
              type="text"
              placeholder="e.g. Performance incentive included"
              value={formData.notes || ""}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none"
            />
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
              <span>{salary ? "Save Changes" : "Save Salary"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
