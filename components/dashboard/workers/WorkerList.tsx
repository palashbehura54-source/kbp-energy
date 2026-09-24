"use client";

import React, { useState } from "react";
import { Worker } from "@/types/dashboard";
import { WorkerModal } from "./WorkerModal";
import { toggleWorkerActive, deleteWorker } from "@/lib/actions/workers";
import { formatINR } from "@/lib/formatters";
import {
  HardHat,
  Plus,
  Search,
  Phone,
  Edit2,
  Archive,
  Loader2,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  CalendarCheck,
} from "lucide-react";

interface WorkerWithAttendance extends Worker {
  present_count?: number;
  absent_count?: number;
}

interface WorkerListProps {
  initialWorkers: WorkerWithAttendance[];
}

export function WorkerList({ initialWorkers }: WorkerListProps) {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState<Worker | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredWorkers = initialWorkers.filter((w) => {
    const q = search.toLowerCase();
    const matchesSearch =
      w.name.toLowerCase().includes(q) ||
      (w.phone || "").toLowerCase().includes(q) ||
      w.worker_type.toLowerCase().includes(q);

    const matchesType =
      filterType === "ALL" ||
      (filterType === "ACTIVE" && w.active) ||
      (filterType === "INACTIVE" && !w.active) ||
      w.worker_type === filterType;

    return matchesSearch && matchesType;
  });

  const handleToggleActive = async (id: string, current: boolean) => {
    setTogglingId(id);
    await toggleWorkerActive(id, current);
    setTogglingId(null);
  };

  const handleArchive = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to archive worker "${name}"?`)) {
      return;
    }
    setDeletingId(id);
    await deleteWorker(id);
    setDeletingId(null);
  };

  return (
    <div className="space-y-6">
      {/* Safeguard Notice */}
      <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-4 flex items-start gap-3 text-xs text-indigo-950">
        <ShieldCheck className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-sm block mb-0.5">
            Physical Employees &amp; Site Labourers Directory
          </span>
          <p className="text-indigo-800 leading-relaxed">
            Workers track physical daily presence and project tasks. They do NOT have Supabase login accounts or credentials. Daily wage rates are used as baseline rates for project labour tracking.
          </p>
        </div>
      </div>

      {/* Action & Search Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search workers by name, phone, trade..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-slate-50 focus:bg-white"
            />
          </div>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-700 font-medium focus:ring-2 focus:ring-brand-navy-900 focus:outline-none"
          >
            <option value="ALL">All Workers</option>
            <option value="ACTIVE">Active Only</option>
            <option value="INACTIVE">Inactive Only</option>
            <option value="Labourer">Labourers</option>
            <option value="Skilled Worker">Skilled Workers</option>
            <option value="Supervisor">Supervisors</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingWorker(null);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-brand-navy-900 text-white text-xs font-semibold hover:bg-brand-navy-800 transition-colors shadow-sm cursor-pointer"
        >
          <Plus className="h-4 w-4 text-emerald-400" />
          <span>Add Worker</span>
        </button>
      </div>

      {/* Workers Table */}
      {filteredWorkers.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-8 sm:p-12 text-center space-y-3">
          <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <HardHat className="h-6 w-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">
            No workers recorded yet.
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Add labourers, electricians, technicians, and supervisors to start tracking daily site attendance.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingWorker(null);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add First Worker</span>
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs whitespace-nowrap">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Worker</th>
                  <th className="py-3 px-4">Type / Trade</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4 text-right">Default Daily Rate</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-center">Attendance Logged</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredWorkers.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{w.name}</div>
                      {w.notes && (
                        <div className="text-[10px] text-slate-400 max-w-xs truncate">
                          {w.notes}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                        {w.worker_type}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-slate-600 font-medium">
                      {w.phone || "—"}
                    </td>

                    <td className="py-3 px-4 text-right font-bold text-slate-900">
                      {formatINR(w.default_daily_rate)}/day
                    </td>

                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        disabled={togglingId === w.id}
                        onClick={() => handleToggleActive(w.id, w.active)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold border transition-all cursor-pointer ${
                          w.active
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200"
                        }`}
                        title="Click to toggle active status"
                      >
                        {togglingId === w.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : w.active ? (
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <XCircle className="h-3 w-3 text-slate-400" />
                        )}
                        <span>{w.active ? "Active" : "Inactive"}</span>
                      </button>
                    </td>

                    <td className="py-3 px-4 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <CalendarCheck className="h-3.5 w-3.5 text-indigo-600" />
                        <span>{w.present_count || 0} Present</span>
                        <span className="text-[10px] text-slate-400">
                          ({w.absent_count || 0} Absent)
                        </span>
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingWorker(w);
                            setIsModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-brand-navy-900 hover:bg-slate-100 transition-colors"
                          title="Edit Worker"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === w.id}
                          onClick={() => handleArchive(w.id, w.name)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors"
                          title="Archive Worker"
                        >
                          {deletingId === w.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-500" />
                          ) : (
                            <Archive className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Worker Modal */}
      <WorkerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        worker={editingWorker}
      />
    </div>
  );
}
