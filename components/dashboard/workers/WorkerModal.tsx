"use client";

import React, { useState, useEffect } from "react";
import { Worker } from "@/types/dashboard";
import { saveWorker, WorkerFormData } from "@/lib/actions/workers";
import { X, Loader2, HardHat } from "lucide-react";

interface WorkerModalProps {
  isOpen: boolean;
  onClose: () => void;
  worker?: Worker | null;
  onSuccess?: () => void;
}

export function WorkerModal({
  isOpen,
  onClose,
  worker,
  onSuccess,
}: WorkerModalProps) {
  const [formData, setFormData] = useState<WorkerFormData>({
    name: "",
    phone: "",
    worker_type: "Labourer",
    default_daily_rate: 450,
    notes: "",
    active: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (worker) {
      setFormData({
        id: worker.id,
        name: worker.name || "",
        phone: worker.phone || "",
        worker_type: worker.worker_type || "Labourer",
        default_daily_rate: Number(worker.default_daily_rate) || 0,
        notes: worker.notes || "",
        active: worker.active !== undefined ? worker.active : true,
      });
    } else {
      setFormData({
        name: "",
        phone: "",
        worker_type: "Labourer",
        default_daily_rate: 450,
        notes: "",
        active: true,
      });
    }
    setError(null);
  }, [worker, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError("Worker name is required.");
      return;
    }

    if (Number(formData.default_daily_rate) < 0) {
      setError("Default daily rate cannot be negative.");
      return;
    }

    setLoading(true);
    setError(null);

    const res = await saveWorker(formData);
    setLoading(false);

    if (res.success) {
      if (onSuccess) onSuccess();
      onClose();
    } else {
      setError(res.error || "Failed to save worker.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-brand-navy-900 text-white">
              <HardHat className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {worker ? "Edit Worker Profile" : "Add Physical Site Worker"}
              </h3>
              <p className="text-[11px] text-slate-500">
                Field labourers &amp; technicians (No login credentials created)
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

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          {error && (
            <div className="p-3 text-xs bg-red-50 border border-red-200 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Worker Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Ramesh Kumar"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Phone Number</label>
              <input
                type="text"
                placeholder="+91 91234 56780"
                value={formData.phone || ""}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Worker Type / Skill</label>
              <select
                value={formData.worker_type}
                onChange={(e) => setFormData({ ...formData, worker_type: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-white font-medium"
              >
                <option value="Labourer">Labourer (Unskilled / General)</option>
                <option value="Skilled Worker">Skilled Worker (Electrician / Welder)</option>
                <option value="Supervisor">Supervisor (Site In-charge)</option>
                <option value="Other">Other Technician</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Default Daily Rate (₹) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                step="1"
                required
                placeholder="450"
                value={formData.default_daily_rate}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    default_daily_rate: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none font-medium"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Employment Status</label>
              <select
                value={formData.active ? "true" : "false"}
                onChange={(e) => setFormData({ ...formData, active: e.target.value === "true" })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-white font-medium"
              >
                <option value="true">Active (Available for Attendance)</option>
                <option value="false">Inactive / On Hold</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Notes / Trade Details</label>
            <textarea
              rows={2}
              placeholder="Civil work, wiring specialization, address..."
              value={formData.notes || ""}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none"
            />
          </div>

          {/* Modal Footer */}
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
              <span>{worker ? "Save Worker" : "Add Worker"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
