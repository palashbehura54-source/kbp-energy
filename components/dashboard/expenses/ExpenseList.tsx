"use client";

import React, { useState } from "react";
import { ExpenseRecord, ExpenseType, Project } from "@/types/dashboard";
import { ExpenseModal } from "./ExpenseModal";
import { deleteExpense } from "@/lib/actions/expenses";
import { formatINR } from "@/lib/formatters";
import {
  Receipt,
  Plus,
  Search,
  Building2,
  Building,
  Edit2,
  Trash2,
  Loader2,
  Utensils,
  Car,
  Home,
  FileSpreadsheet,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface ExpenseListProps {
  initialExpenses: ExpenseRecord[];
  projects: Project[];
  defaultProjectId?: string;
}

export function ExpenseList({
  initialExpenses,
  projects,
  defaultProjectId,
}: ExpenseListProps) {
  const router = useRouter();
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(initialExpenses);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedScope, setSelectedScope] = useState<string>(
    defaultProjectId || "ALL"
  );
  const [selectedType, setSelectedType] = useState<string>("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseRecord | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  React.useEffect(() => {
    setExpenses(initialExpenses);
  }, [initialExpenses]);

  const filteredExpenses = expenses.filter((exp) => {
    const matchesScope =
      selectedScope === "ALL"
        ? true
        : selectedScope === "COMPANY"
        ? !exp.project_id
        : exp.project_id === selectedScope;

    const matchesType =
      selectedType === "ALL" || exp.expense_type === selectedType;

    const matchesSearch =
      exp.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (exp.paid_by && exp.paid_by.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (exp.notes && exp.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesScope && matchesType && matchesSearch;
  });

  const totalFilteredAmount = filteredExpenses.reduce(
    (acc, e) => acc + (Number(e.amount) || 0),
    0
  );

  const projectDirectAmount = filteredExpenses
    .filter((e) => !!e.project_id)
    .reduce((acc, e) => acc + (Number(e.amount) || 0), 0);

  const companyOverheadAmount = filteredExpenses
    .filter((e) => !e.project_id)
    .reduce((acc, e) => acc + (Number(e.amount) || 0), 0);

  const handleDelete = async (id: string, desc: string, projectId?: string | null) => {
    if (!confirm(`Are you sure you want to delete expense "${desc}"? Affected project/company totals will recalculate immediately.`)) {
      return;
    }
    setDeletingId(id);
    const res = await deleteExpense(id, projectId || undefined);
    setDeletingId(null);
    if (res.success) {
      setExpenses((prev) => prev.filter((e) => e.id !== id));
      router.refresh();
    } else {
      alert(res.error || "Failed to delete expense record");
    }
  };

  const getProjectName = (projectId?: string | null) => {
    if (!projectId) return null;
    const p = projects.find((proj) => proj.id === projectId);
    return p ? p.name : "Unknown Project";
  };

  const renderTypeBadge = (type: ExpenseType) => {
    switch (type) {
      case "LABOUR_TRANSPORTATION":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <Car className="h-3 w-3" />
            Transportation
          </span>
        );
      case "LABOUR_FOOD":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Utensils className="h-3 w-3" />
            Food &amp; Refreshment
          </span>
        );
      case "LABOUR_ACCOMMODATION":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
            <Home className="h-3 w-3" />
            Accommodation
          </span>
        );
      case "OTHER":
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            <FileSpreadsheet className="h-3 w-3" />
            Other Expense
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Expenses Filtered
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {formatINR(totalFilteredAmount)}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {filteredExpenses.length} record{filteredExpenses.length === 1 ? "" : "s"}
            </p>
          </div>
          <div className="p-3 bg-brand-navy-50 rounded-xl text-brand-navy-900 border border-brand-navy-100">
            <Receipt className="h-6 w-6 text-brand-navy-900" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Project Direct Expenses
            </p>
            <p className="text-2xl font-bold text-emerald-700 mt-1">
              {formatINR(projectDirectAmount)}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Assigned directly to project costs
            </p>
          </div>
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600 border border-emerald-100">
            <Building2 className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Company Overheads
            </p>
            <p className="text-2xl font-bold text-slate-700 mt-1">
              {formatINR(companyOverheadAmount)}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              General operational expenses (Unassigned)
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
              placeholder="Search expenses by description, paid by, voucher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-slate-50/50"
            />
          </div>

          {/* Allocation Filter */}
          <div className="w-full sm:w-56">
            <select
              value={selectedScope}
              onChange={(e) => setSelectedScope(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-white"
            >
              <option value="ALL">All Allocation Scopes</option>
              <option value="COMPANY">🏢 Company Overheads Only</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  ⚡ Project: {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Type Filter */}
          <div className="w-full sm:w-52">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-white"
            >
              <option value="ALL">All Expense Types</option>
              <option value="LABOUR_TRANSPORTATION">Transportation</option>
              <option value="LABOUR_FOOD">Food &amp; Refreshments</option>
              <option value="LABOUR_ACCOMMODATION">Accommodation</option>
              <option value="OTHER">Other Expense</option>
            </select>
          </div>
        </div>

        {/* Log Expense Button */}
        <button
          onClick={() => {
            setEditingExpense(null);
            setIsModalOpen(true);
          }}
          className="w-full md:w-auto px-4 py-2 bg-brand-navy-900 hover:bg-brand-navy-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-colors whitespace-nowrap"
        >
          <Plus className="h-4 w-4 text-emerald-400" />
          <span>Log Expense</span>
        </button>
      </div>

      {/* Expense Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[11px] tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Particulars / Description</th>
                <th className="px-5 py-3.5">Allocation Scope</th>
                <th className="px-5 py-3.5">Classification</th>
                <th className="px-5 py-3.5">Paid By / Method</th>
                <th className="px-5 py-3.5 text-right">Amount (₹)</th>
                <th className="px-5 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                    <Receipt className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-700">No expenses recorded</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {searchQuery || selectedScope !== "ALL" || selectedType !== "ALL"
                        ? "No expense records matched your filter criteria."
                        : "Click 'Log Expense' to record project support costs or company overheads."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((e) => {
                  const amt = Number(e.amount) || 0;
                  const projName = getProjectName(e.project_id);

                  return (
                    <tr
                      key={e.id}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      <td className="px-5 py-3.5 font-medium text-slate-600 whitespace-nowrap">
                        {e.date || "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-900">{e.description}</div>
                        {e.notes && (
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            Ref: {e.notes}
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
                            Company Overhead
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">{renderTypeBadge(e.expense_type)}</td>
                      <td className="px-5 py-3.5">
                        <div className="text-slate-800 font-medium">
                          {e.paid_by || "Company"}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {e.payment_method || "Cash"}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right font-bold text-slate-900">
                        {formatINR(amt)}
                      </td>
                      <td className="px-5 py-3.5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => {
                              setEditingExpense(e);
                              setIsModalOpen(true);
                            }}
                            className="p-1.5 text-slate-500 hover:text-brand-navy-900 rounded-lg hover:bg-slate-100 transition-colors"
                            title="Edit Expense"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() =>
                              handleDelete(e.id, e.description, e.project_id)
                            }
                            disabled={deletingId === e.id}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                            title="Delete Expense"
                          >
                            {deletingId === e.id ? (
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
        <ExpenseModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingExpense(null);
          }}
          expense={editingExpense}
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
