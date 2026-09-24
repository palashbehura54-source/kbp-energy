"use client";

import React, { useState } from "react";
import { SalaryRecord, Project } from "@/types/dashboard";
import { SalaryModal } from "./SalaryModal";
import { deleteSalary } from "@/lib/actions/salaries";
import { formatINR } from "@/lib/formatters";
import {
  Landmark,
  Plus,
  Search,
  Building2,
  Building,
  Edit2,
  Trash2,
  Loader2,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface SalaryListProps {
  initialSalaries: SalaryRecord[];
  projects: Project[];
  defaultProjectId?: string;
}

export function SalaryList({
  initialSalaries,
  projects,
  defaultProjectId,
}: SalaryListProps) {
  const router = useRouter();
  const [salaries, setSalaries] = useState<SalaryRecord[]>(initialSalaries);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedScope, setSelectedScope] = useState<string>(
    defaultProjectId || "ALL"
  );
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSalary, setEditingSalary] = useState<SalaryRecord | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  React.useEffect(() => {
    setSalaries(initialSalaries);
  }, [initialSalaries]);

  const filteredSalaries = salaries.filter((s) => {
    const matchesScope =
      selectedScope === "ALL"
        ? true
        : selectedScope === "COMPANY"
        ? !s.project_id
        : s.project_id === selectedScope;

    const matchesStatus =
      selectedStatus === "ALL" || s.payment_status === selectedStatus;

    const matchesSearch =
      s.employee_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.notes && s.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesScope && matchesStatus && matchesSearch;
  });

  const calculateFinalSalary = (s: SalaryRecord) => {
    const basic = Number(s.basic_salary) || 0;
    const bonus = Number(s.bonus) || 0;
    const advance = Number(s.advance) || 0;
    const deduction = Number(s.other_deduction) || 0;
    return Math.max(0, basic + bonus - advance - deduction);
  };

  const totalPayroll = filteredSalaries.reduce(
    (acc, s) => acc + calculateFinalSalary(s),
    0
  );

  const projectAllocatedSalaryTotal = filteredSalaries
    .filter((s) => !!s.project_id)
    .reduce((acc, s) => acc + calculateFinalSalary(s), 0);

  const companySalaryTotal = filteredSalaries
    .filter((s) => !s.project_id)
    .reduce((acc, s) => acc + calculateFinalSalary(s), 0);

  const handleDelete = async (id: string, name: string, projectId?: string | null) => {
    if (!confirm(`Are you sure you want to delete the salary record for "${name}"? Affected totals will recalculate immediately.`)) {
      return;
    }
    setDeletingId(id);
    const res = await deleteSalary(id, projectId || undefined);
    setDeletingId(null);
    if (res.success) {
      setSalaries((prev) => prev.filter((s) => s.id !== id));
      router.refresh();
    } else {
      alert(res.error || "Failed to delete salary record");
    }
  };

  const getProjectName = (projectId?: string | null) => {
    if (!projectId) return null;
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
              Total Payroll Net
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {formatINR(totalPayroll)}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {filteredSalaries.length} employee record{filteredSalaries.length === 1 ? "" : "s"}
            </p>
          </div>
          <div className="p-3 bg-brand-navy-50 rounded-xl text-brand-navy-900 border border-brand-navy-100">
            <Landmark className="h-6 w-6 text-brand-navy-900" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Project-Allocated Salaries
            </p>
            <p className="text-2xl font-bold text-emerald-700 mt-1">
              {formatINR(projectAllocatedSalaryTotal)}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Direct project cost component
            </p>
          </div>
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600 border border-emerald-100">
            <Building2 className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Company Office Salaries
            </p>
            <p className="text-2xl font-bold text-slate-700 mt-1">
              {formatINR(companySalaryTotal)}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              General company overheads (Unassigned)
            </p>
          </div>
          <div className="p-3 bg-slate-100 rounded-xl text-slate-700 border border-slate-200">
            <Building className="h-6 w-6" />
          </div>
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
              placeholder="Search salaries by staff name, remarks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-slate-50/50"
            />
          </div>

          {/* Allocation Scope Filter */}
          <div className="w-full sm:w-60">
            <select
              value={selectedScope}
              onChange={(e) => setSelectedScope(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-white"
            >
              <option value="ALL">All Staff &amp; Allocations</option>
              <option value="COMPANY">🏢 Company-Level Staff Only</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  ⚡ Project: {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="w-full sm:w-44">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-white"
            >
              <option value="ALL">All Disbursement Status</option>
              <option value="PENDING">Pending</option>
              <option value="PAID">Disbursed / Paid</option>
            </select>
          </div>
        </div>

        {/* Process Salary Button */}
        <button
          onClick={() => {
            setEditingSalary(null);
            setIsModalOpen(true);
          }}
          className="w-full md:w-auto px-4 py-2 bg-brand-navy-900 hover:bg-brand-navy-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-colors whitespace-nowrap"
        >
          <Plus className="h-4 w-4 text-emerald-400" />
          <span>Process Salary</span>
        </button>
      </div>

      {/* Salary Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[11px] tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Month</th>
                <th className="px-5 py-3.5">Employee Name</th>
                <th className="px-5 py-3.5">Allocation Scope</th>
                <th className="px-5 py-3.5 text-right">Basic</th>
                <th className="px-5 py-3.5 text-right">Bonus</th>
                <th className="px-5 py-3.5 text-right">Deductions</th>
                <th className="px-5 py-3.5 text-right">Final Salary</th>
                <th className="px-5 py-3.5 text-center">Status</th>
                <th className="px-5 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSalaries.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-12 text-center text-slate-500">
                    <Landmark className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-700">No salary records found</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {searchQuery || selectedScope !== "ALL" || selectedStatus !== "ALL"
                        ? "No payroll records matched your filter criteria."
                        : "Click 'Process Salary' to log staff payroll and project allocations."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredSalaries.map((s) => {
                  const basic = Number(s.basic_salary) || 0;
                  const bonus = Number(s.bonus) || 0;
                  const advance = Number(s.advance) || 0;
                  const deduction = Number(s.other_deduction) || 0;
                  const finalSal = calculateFinalSalary(s);
                  const projName = getProjectName(s.project_id);

                  return (
                    <tr
                      key={s.id}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      <td className="px-5 py-3.5 font-medium text-slate-600 whitespace-nowrap">
                        {s.month}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-900">
                          {s.employee_name}
                        </div>
                        {s.notes && (
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {s.notes}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        {projName ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <Building2 className="h-3 w-3" />
                            {projName}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                            <Building className="h-3 w-3" />
                            Company Staff
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right text-slate-700 font-medium">
                        {formatINR(basic)}
                      </td>
                      <td className="px-5 py-3.5 text-right text-emerald-600 font-medium">
                        {bonus > 0 ? `+${formatINR(bonus)}` : "—"}
                      </td>
                      <td className="px-5 py-3.5 text-right text-red-600 font-medium">
                        {advance + deduction > 0
                          ? `-${formatINR(advance + deduction)}`
                          : "—"}
                      </td>
                      <td className="px-5 py-3.5 text-right font-bold text-slate-900">
                        {formatINR(finalSal)}
                      </td>
                      <td className="px-5 py-3.5 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold ${
                            s.payment_status === "PAID"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
                          }`}
                        >
                          {s.payment_status === "PAID" ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" />
                              Paid
                            </>
                          ) : (
                            <>
                              <Clock className="h-3 w-3" />
                              Pending
                            </>
                          )}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => {
                              setEditingSalary(s);
                              setIsModalOpen(true);
                            }}
                            className="p-1.5 text-slate-500 hover:text-brand-navy-900 rounded-lg hover:bg-slate-100 transition-colors"
                            title="Edit Salary"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() =>
                              handleDelete(s.id, s.employee_name, s.project_id)
                            }
                            disabled={deletingId === s.id}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                            title="Delete Salary"
                          >
                            {deletingId === s.id ? (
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
        <SalaryModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingSalary(null);
          }}
          salary={editingSalary}
          projects={projects}
          defaultProjectId={
            selectedScope !== "ALL" && selectedScope !== "COMPANY"
              ? selectedScope
              : defaultProjectId
          }
          onSuccess={() => {
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
