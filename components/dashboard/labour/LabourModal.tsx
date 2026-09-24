"use client";

import React, { useState, useEffect } from "react";
import { LabourRecord, Project, Worker } from "@/types/dashboard";
import { saveLabour, LabourFormData } from "@/lib/actions/labour";
import { formatINR } from "@/lib/formatters";
import { X, Loader2, Users, ShieldAlert } from "lucide-react";

interface LabourModalProps {
  isOpen: boolean;
  onClose: () => void;
  labour?: LabourRecord | null;
  projects: Project[];
  workers: Worker[];
  defaultProjectId?: string;
  defaultWorkerId?: string;
  onSuccess?: () => void;
}

export function LabourModal({
  isOpen,
  onClose,
  labour,
  projects,
  workers,
  defaultProjectId,
  defaultWorkerId,
  onSuccess,
}: LabourModalProps) {
  const [formData, setFormData] = useState<LabourFormData>({
    worker_id: defaultWorkerId || (workers[0]?.id || ""),
    project_id: defaultProjectId || (projects[0]?.id || ""),
    date: new Date().toISOString().split("T")[0],
    days: 1,
    daily_rate: 0,
    advance_paid: 0,
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (labour) {
      setFormData({
        id: labour.id,
        worker_id: labour.worker_id || "",
        project_id: labour.project_id || "",
        date: labour.date || new Date().toISOString().split("T")[0],
        days: Number(labour.days) || 1,
        daily_rate: Number(labour.daily_rate) || 0,
        advance_paid: Number(labour.advance_paid) || 0,
        notes: labour.notes || "",
      });
    } else {
      const initialWorkerId = defaultWorkerId || workers[0]?.id || "";
      const selectedWorker = workers.find((w) => w.id === initialWorkerId);
      setFormData({
        worker_id: initialWorkerId,
        project_id: defaultProjectId || (projects[0]?.id || ""),
        date: new Date().toISOString().split("T")[0],
        days: 1,
        daily_rate: selectedWorker ? Number(selectedWorker.default_daily_rate) || 0 : 0,
        advance_paid: 0,
        notes: "",
      });
    }
    setError(null);
  }, [labour, isOpen, projects, workers, defaultProjectId, defaultWorkerId]);

  if (!isOpen) return null;

  const handleWorkerChange = (workerId: string) => {
    const selectedWorker = workers.find((w) => w.id === workerId);
    setFormData((prev) => ({
      ...prev,
      worker_id: workerId,
      daily_rate: selectedWorker ? Number(selectedWorker.default_daily_rate) || prev.daily_rate : prev.daily_rate,
    }));
  };

  const daysNum = Number(formData.days) || 0;
  const rateNum = Number(formData.daily_rate) || 0;
  const advanceNum = Number(formData.advance_paid) || 0;

  const grossCost = daysNum * rateNum;
  const balancePayable = Math.max(0, grossCost - advanceNum);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.worker_id) {
      setError("Please select a worker.");
      return;
    }

    if (!formData.project_id) {
      setError("Please select a target project.");
      return;
    }

    if (Number(formData.days) <= 0) {
      setError("Days worked must be greater than 0.");
      return;
    }

    if (Number(formData.daily_rate) < 0) {
      setError("Daily rate cannot be negative.");
      return;
    }

    if (Number(formData.advance_paid) < 0) {
      setError("Advance paid cannot be negative.");
      return;
    }

    setLoading(true);
    setError(null);

    const res = await saveLabour(formData);
    setLoading(false);

    if (res.success) {
      if (onSuccess) onSuccess();
      onClose();
    } else {
      setError(res.error || "Failed to save labour record.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-brand-navy-900 text-white">
              <Users className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {labour ? "Edit Labour Record" : "Log Labour Wages"}
              </h3>
              <p className="text-[11px] text-slate-500">
                Project direct labour cost = Days × Daily Rate.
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
                Worker <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={formData.worker_id}
                onChange={(e) => handleWorkerChange(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-white font-medium"
              >
                <option value="">-- Select Worker --</option>
                {workers.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.worker_type})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Target Project <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={formData.project_id}
                onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-white font-medium"
              >
                <option value="">-- Select Project --</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Days Worked <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0.25"
                step="0.25"
                required
                value={formData.days}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    days: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none font-medium"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Daily Rate (₹) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                step="1"
                required
                value={formData.daily_rate}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    daily_rate: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none font-medium"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Advance Paid (₹)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={formData.advance_paid}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    advance_paid: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none font-medium text-amber-600"
              />
            </div>
          </div>

          {/* Real-time Calculation Panel & Safeguard Notice */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 text-xs">
            <div className="flex justify-between items-center text-slate-600">
              <span>Gross Labour Cost (Days × Daily Rate):</span>
              <span className="font-bold text-slate-900">{formatINR(grossCost)}</span>
            </div>
            <div className="flex justify-between items-center text-amber-700">
              <span>Advance Paid Disbursed:</span>
              <span className="font-semibold">- {formatINR(advanceNum)}</span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between items-center font-bold">
              <span className="text-slate-800">Net Balance Due to Worker:</span>
              <span className="text-emerald-700 text-sm">{formatINR(balancePayable)}</span>
            </div>
            <div className="pt-1 flex items-start gap-1.5 text-[10px] text-slate-500 leading-tight">
              <ShieldAlert className="h-3.5 w-3.5 text-brand-navy-900 shrink-0 mt-0.5" />
              <span>
                <strong>Financial Safeguard:</strong> Gross Labour Cost ({formatINR(grossCost)}) is added to project direct cost. Advance paid reduces worker balance due and does not reduce gross project cost.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Date Logged</label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Notes / Task Ref</label>
              <input
                type="text"
                placeholder="e.g. Structure erection work"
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
              <span>{labour ? "Save Changes" : "Log Labour"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
