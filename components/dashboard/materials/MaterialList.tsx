"use client";

import React, { useState } from "react";
import { Material, Project, Category } from "@/types/dashboard";
import { MaterialModal } from "./MaterialModal";
import { deleteMaterial } from "@/lib/actions/materials";
import { formatINR } from "@/lib/formatters";
import {
  Package,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  AlertCircle,
  Building2,
  Tag,
  Loader2,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface MaterialListProps {
  initialMaterials: Material[];
  projects: Project[];
  categories: Category[];
  defaultProjectId?: string;
}

export function MaterialList({
  initialMaterials,
  projects,
  categories,
  defaultProjectId,
}: MaterialListProps) {
  const router = useRouter();
  const [materials, setMaterials] = useState<Material[]>(initialMaterials);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    defaultProjectId || "ALL"
  );
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Sync state if initialMaterials changes
  React.useEffect(() => {
    setMaterials(initialMaterials);
  }, [initialMaterials]);

  const filteredMaterials = materials.filter((m) => {
    const matchesProject =
      selectedProjectId === "ALL" || m.project_id === selectedProjectId;
    const matchesStatus =
      selectedStatus === "ALL" || m.payment_status === selectedStatus;
    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.supplier && m.supplier.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (m.notes && m.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesProject && matchesStatus && matchesSearch;
  });

  const totalCost = filteredMaterials.reduce((acc, m) => {
    const qty = Number(m.quantity) || 0;
    const rate = Number(m.rate) || 0;
    return acc + qty * rate;
  }, 0);

  const pendingPaymentCost = filteredMaterials
    .filter((m) => m.payment_status === "PENDING")
    .reduce((acc, m) => {
      const qty = Number(m.quantity) || 0;
      const rate = Number(m.rate) || 0;
      return acc + qty * rate;
    }, 0);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete material record "${name}"? This will immediately update project totals.`)) {
      return;
    }
    setDeletingId(id);
    const res = await deleteMaterial(id);
    setDeletingId(null);
    if (res.success) {
      setMaterials((prev) => prev.filter((m) => m.id !== id));
      router.refresh();
    } else {
      alert(res.error || "Failed to delete material");
    }
  };

  const getProjectName = (projectId: string) => {
    const p = projects.find((proj) => proj.id === projectId);
    return p ? p.name : "Unknown Project";
  };

  const getCategoryName = (catId?: string | null) => {
    if (!catId) return "General Supplies";
    const c = categories.find((cat) => cat.id === catId);
    return c ? c.name : "General Supplies";
  };

  return (
    <div className="space-y-6">
      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Materials Cost
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {formatINR(totalCost)}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Across {filteredMaterials.length} item{filteredMaterials.length === 1 ? "" : "s"}
            </p>
          </div>
          <div className="p-3 bg-brand-navy-50 rounded-xl text-brand-navy-900 border border-brand-navy-100">
            <Package className="h-6 w-6 text-brand-navy-900" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Pending Payments
            </p>
            <p className="text-2xl font-bold text-amber-600 mt-1">
              {formatINR(pendingPaymentCost)}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Unsettled supplier dues
            </p>
          </div>
          <div className="p-3 bg-amber-50 rounded-xl text-amber-600 border border-amber-100">
            <AlertCircle className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Active Project Scope
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {selectedProjectId === "ALL"
                ? `${projects.length} Projects`
                : getProjectName(selectedProjectId)}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Filtered allocation scope
            </p>
          </div>
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600 border border-emerald-100">
            <Building2 className="h-6 w-6" />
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
              placeholder="Search materials by item name, supplier, notes..."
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

          {/* Status Filter */}
          <div className="w-full sm:w-44">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-white"
            >
              <option value="ALL">All Payment Status</option>
              <option value="PENDING">Pending</option>
              <option value="PAID">Paid</option>
              <option value="PARTIALLY PAID">Partially Paid</option>
            </select>
          </div>
        </div>

        {/* Add Material Button */}
        <button
          onClick={() => {
            setEditingMaterial(null);
            setIsModalOpen(true);
          }}
          className="w-full md:w-auto px-4 py-2 bg-brand-navy-900 hover:bg-brand-navy-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-colors whitespace-nowrap"
        >
          <Plus className="h-4 w-4 text-emerald-400" />
          <span>Add Material</span>
        </button>
      </div>

      {/* Materials Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[11px] tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Material & Category</th>
                <th className="px-5 py-3.5">Project</th>
                <th className="px-5 py-3.5 text-right">Quantity</th>
                <th className="px-5 py-3.5 text-right">Rate (₹)</th>
                <th className="px-5 py-3.5 text-right">Total Cost</th>
                <th className="px-5 py-3.5">Supplier / Status</th>
                <th className="px-5 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMaterials.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-slate-500">
                    <Package className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-700">No materials recorded</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {searchQuery || selectedProjectId !== "ALL"
                        ? "No material records matched your filter criteria."
                        : "Click 'Add Material' to log supplies and track project costs."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredMaterials.map((m) => {
                  const qty = Number(m.quantity) || 0;
                  const rate = Number(m.rate) || 0;
                  const rowTotal = qty * rate;

                  return (
                    <tr
                      key={m.id}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      <td className="px-5 py-3.5 font-medium text-slate-600 whitespace-nowrap">
                        {m.date || "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-900">{m.name}</div>
                        <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                          <Tag className="h-3 w-3" />
                          <span>{getCategoryName(m.category_id)}</span>
                          {m.notes && <span>• {m.notes}</span>}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700 font-medium">
                        {getProjectName(m.project_id)}
                      </td>
                      <td className="px-5 py-3.5 text-right font-medium text-slate-800">
                        {qty} {m.unit || "Nos"}
                      </td>
                      <td className="px-5 py-3.5 text-right text-slate-600 font-medium">
                        {formatINR(rate)}
                      </td>
                      <td className="px-5 py-3.5 text-right font-bold text-slate-900">
                        {formatINR(rowTotal)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="text-slate-700 font-medium">
                          {m.supplier || "—"}
                        </div>
                        <span
                          className={`inline-block px-2 py-0.5 mt-1 rounded text-[10px] font-semibold ${
                            m.payment_status === "PAID"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : m.payment_status === "PARTIALLY PAID"
                              ? "bg-blue-50 text-blue-700 border border-blue-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
                          }`}
                        >
                          {m.payment_status || "PENDING"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => {
                              setEditingMaterial(m);
                              setIsModalOpen(true);
                            }}
                            className="p-1.5 text-slate-500 hover:text-brand-navy-900 rounded-lg hover:bg-slate-100 transition-colors"
                            title="Edit Material"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(m.id, m.name)}
                            disabled={deletingId === m.id}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                            title="Delete Material"
                          >
                            {deletingId === m.id ? (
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
        <MaterialModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingMaterial(null);
          }}
          material={editingMaterial}
          projects={projects}
          categories={categories}
          defaultProjectId={
            selectedProjectId !== "ALL" ? selectedProjectId : defaultProjectId
          }
          onSuccess={() => {
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
