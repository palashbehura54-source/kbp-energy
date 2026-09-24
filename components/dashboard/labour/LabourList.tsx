"use client";

import React, { useState } from "react";
import { LabourRecord, Project, Worker } from "@/types/dashboard";
import { LabourModal } from "./LabourModal";
import { deleteLabour } from "@/lib/actions/labour";
import { formatINR } from "@/lib/formatters";
import {
  Users,
  Plus,
  Search,
  Building2,
  Edit2,
  Trash2,
  Loader2,
  ShieldAlert,
  Wallet,
  Coins,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface LabourListProps {
  initialLabour: LabourRecord[];
  projects: Project[];
  workers: Worker[];
  defaultProjectId?: string;
}

export function LabourList({
  initialLabour,
  projects,
  workers,
  defaultProjectId,
}: LabourListProps) {
  const router = useRouter();
  const [labourRecords, setLabourRecords] = useState<LabourRecord[]>(initialLabour);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    defaultProjectId || "ALL"
  );
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLabour, setEditingLabour] = useState<LabourRecord | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  React.useEffect(() => {
    setLabourRecords(initialLabour);
  }, [initialLabour]);

  const filteredRecords = labourRecords.filter((rec) => {
    const matchesProject =
      selectedProjectId === "ALL" || rec.project_id === selectedProjectId;
    const matchesWorker =
      selectedWorkerId === "ALL" || rec.worker_id === selectedWorkerId;
    const worker = workers.find((w) => w.id === rec.worker_id);
    const workerName = worker ? worker.name : "";
    const matchesSearch =
      workerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (rec.notes && rec.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesProject && matchesWorker && matchesSearch;
  });

  const totalGrossCost = filteredRecords.reduce((acc, r) => {
    const days = Number(r.days) || 0;
    const rate = Number(r.daily_rate) || 0;
    return acc + days * rate;
  }, 0);

  const totalAdvance = filteredRecords.reduce((acc, r) => {
    return acc + (Number(r.advance_paid) || 0);
  }, 0);

  const totalBalanceDue = Math.max(0, totalGrossCost - totalAdvance);

  const handleDelete = async (id: string, workerName: string, projectId: string) => {
    if (!confirm(`Are you sure you want to delete this labour entry for "${workerName}"? Project costs will recalculate immediately.`)) {
      return;
    }
    setDeletingId(id);
    const res = await deleteLabour(id, projectId);
    setDeletingId(null);
    if (res.success) {
      setLabourRecords((prev) => prev.filter((r) => r.id !== id));
      router.refresh();
    } else {
      alert(res.error || "Failed to delete labour record");
    }
  };

  const getWorker = (workerId: string) => {
    return workers.find((w) => w.id === workerId);
  };

  const getProjectName = (projectId: string) => {
    const p = projects.find((proj) => proj.id === projectId);
    return p ? p.name : "Unknown Project";
  };

  return (
    <div className="space-y-6">
      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Gross Labour Cost
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {formatINR(totalGrossCost)}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Days × Daily Rate (Project Cost)
            </p>
          </div>
          <div className="p-3 bg-brand-navy-50 rounded-xl text-brand-navy-900 border border-brand-navy-100">
            <Users className="h-6 w-6 text-brand-navy-900" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Advances Disbursed
            </p>
            <p className="text-2xl font-bold text-amber-600 mt-1">
              {formatINR(totalAdvance)}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Total pre-payments to workers
            </p>
          </div>
          <div className="p-3 bg-amber-50 rounded-xl text-amber-600 border border-amber-100">
            <Coins className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Net Balance Due
            </p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">
              {formatINR(totalBalanceDue)}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Gross Cost − Advance Paid
            </p>
          </div>
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600 border border-emerald-100">
            <Wallet className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Financial Safeguard Banner */}
      <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 text-sky-700 shrink-0 mt-0.5" />
        <div className="text-xs text-sky-900">
          <span className="font-bold">Financial Safeguard Enforced:</span> Labour wages recorded here are the direct financial cost for projects ($Days \times Rate$). Worker advances reduce the pending balance payable to the worker, never the project&apos;s gross labour cost. Physical daily attendance does not automatically generate financial costs.
        </div>
      </div>

      {/* Action Controls & Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="flex flex-1 flex-col sm:flex-row gap-3 w-full">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search labour by worker name, notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-slate-50/50"
            />
          </div>

          {/* Project Filter */}
          <div className="w-full sm:w-56">
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-white"
            >
              <option value="ALL">All Projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Worker Filter */}
          <div className="w-full sm:w-48">
            <select
              value={selectedWorkerId}
              onChange={(e) => setSelectedWorkerId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-white"
            >
              <option value="ALL">All Workers</option>
              {workers.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Log Labour Button */}
        <button
          onClick={() => {
            setEditingLabour(null);
            setIsModalOpen(true);
          }}
          className="w-full md:w-auto px-4 py-2 bg-brand-navy-900 hover:bg-brand-navy-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-colors whitespace-nowrap"
        >
          <Plus className="h-4 w-4 text-emerald-400" />
          <span>Log Labour Wages</span>
        </button>
      </div>

      {/* Labour Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[11px] tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Worker</th>
                <th className="px-5 py-3.5">Project</th>
                <th className="px-5 py-3.5 text-right">Days</th>
                <th className="px-5 py-3.5 text-right">Daily Rate</th>
                <th className="px-5 py-3.5 text-right">Gross Cost</th>
                <th className="px-5 py-3.5 text-right">Advance Paid</th>
                <th className="px-5 py-3.5 text-right">Balance Due</th>
                <th className="px-5 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-12 text-center text-slate-500">
                    <Users className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-700">No labour records found</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {searchQuery || selectedProjectId !== "ALL" || selectedWorkerId !== "ALL"
                        ? "No entries matched your filter criteria."
                        : "Click 'Log Labour Wages' to record worker shifts and track wage liabilities."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredRecords.map((r) => {
                  const worker = getWorker(r.worker_id);
                  const days = Number(r.days) || 0;
                  const rate = Number(r.daily_rate) || 0;
                  const advance = Number(r.advance_paid) || 0;
                  const gross = days * rate;
                  const balance = Math.max(0, gross - advance);

                  return (
                    <tr
                      key={r.id}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      <td className="px-5 py-3.5 font-medium text-slate-600 whitespace-nowrap">
                        {r.date || "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-900">
                          {worker ? worker.name : "Unknown Worker"}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {worker?.worker_type || "Worker"}
                          {r.notes && <span> • {r.notes}</span>}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700 font-medium">
                        {getProjectName(r.project_id)}
                      </td>
                      <td className="px-5 py-3.5 text-right font-medium text-slate-800">
                        {days}
                      </td>
                      <td className="px-5 py-3.5 text-right text-slate-600 font-medium">
                        {formatINR(rate)}
                      </td>
                      <td className="px-5 py-3.5 text-right font-bold text-slate-900">
                        {formatINR(gross)}
                      </td>
                      <td className="px-5 py-3.5 text-right font-medium text-amber-600">
                        {advance > 0 ? formatINR(advance) : "—"}
                      </td>
                      <td className="px-5 py-3.5 text-right font-bold text-emerald-700">
                        {formatINR(balance)}
                      </td>
                      <td className="px-5 py-3.5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => {
                              setEditingLabour(r);
                              setIsModalOpen(true);
                            }}
                            className="p-1.5 text-slate-500 hover:text-brand-navy-900 rounded-lg hover:bg-slate-100 transition-colors"
                            title="Edit Record"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() =>
                              handleDelete(
                                r.id,
                                worker ? worker.name : "Worker",
                                r.project_id
                              )
                            }
                            disabled={deletingId === r.id}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                            title="Delete Record"
                          >
                            {deletingId === r.id ? (
                              <Loader2 className="h-4 w-4 animate-spin text-red-600" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <LabourModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingLabour(null);
          }}
          labour={editingLabour}
          projects={projects}
          workers={workers}
          defaultProjectId={
            selectedProjectId !== "ALL" ? selectedProjectId : defaultProjectId
          }
          defaultWorkerId={
            selectedWorkerId !== "ALL" ? selectedWorkerId : undefined
          }
          onSuccess={() => {
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
