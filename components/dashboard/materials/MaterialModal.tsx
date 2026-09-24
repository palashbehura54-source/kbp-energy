"use client";

import React, { useState, useEffect } from "react";
import { Material, Project, Category } from "@/types/dashboard";
import { saveMaterial, MaterialFormData } from "@/lib/actions/materials";
import { formatINR } from "@/lib/formatters";
import { X, Loader2, Package } from "lucide-react";

interface MaterialModalProps {
  isOpen: boolean;
  onClose: () => void;
  material?: Material | null;
  projects: Project[];
  categories: Category[];
  defaultProjectId?: string;
  onSuccess?: () => void;
}

export function MaterialModal({
  isOpen,
  onClose,
  material,
  projects,
  categories,
  defaultProjectId,
  onSuccess,
}: MaterialModalProps) {
  const [formData, setFormData] = useState<MaterialFormData>({
    project_id: defaultProjectId || (projects[0]?.id || ""),
    name: "",
    category_id: "",
    quantity: 1,
    unit: "Nos",
    rate: 0,
    supplier: "",
    payment_status: "PENDING",
    date: new Date().toISOString().split("T")[0],
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (material) {
      setFormData({
        id: material.id,
        project_id: material.project_id || "",
        name: material.name || "",
        category_id: material.category_id || "",
        quantity: Number(material.quantity) || 1,
        unit: material.unit || "Nos",
        rate: Number(material.rate) || 0,
        supplier: material.supplier || "",
        payment_status: material.payment_status || "PENDING",
        date: material.date || new Date().toISOString().split("T")[0],
        notes: material.notes || "",
      });
    } else {
      setFormData({
        project_id: defaultProjectId || (projects[0]?.id || ""),
        name: "",
        category_id: categories.length > 0 ? categories[0].id : "",
        quantity: 1,
        unit: "Nos",
        rate: 0,
        supplier: "",
        payment_status: "PENDING",
        date: new Date().toISOString().split("T")[0],
        notes: "",
      });
    }
    setError(null);
  }, [material, isOpen, projects, categories, defaultProjectId]);

  if (!isOpen) return null;

  const totalCalculated =
    (Number(formData.quantity) || 0) * (Number(formData.rate) || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError("Material name is required.");
      return;
    }

    if (!formData.project_id) {
      setError("Please select a target project.");
      return;
    }

    if (Number(formData.quantity) <= 0) {
      setError("Quantity must be greater than 0.");
      return;
    }

    if (Number(formData.rate) < 0) {
      setError("Unit rate cannot be negative.");
      return;
    }

    setLoading(true);
    setError(null);

    const res = await saveMaterial(formData);
    setLoading(false);

    if (res.success) {
      if (onSuccess) onSuccess();
      onClose();
    } else {
      setError(res.error || "Failed to save material record.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-brand-navy-900 text-white">
              <Package className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {material ? "Edit Material Record" : "Add Project Material"}
              </h3>
              <p className="text-[11px] text-slate-500">
                Logged items contribute directly to project material costs (Qty × Rate).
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Material / Item Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 40mm Solar DC Cable"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Category</label>
              <select
                value={formData.category_id || ""}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-white"
              >
                <option value="">-- General Supplies --</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Quantity <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0.001"
                step="any"
                required
                value={formData.quantity}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    quantity: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none font-medium"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Unit</label>
              <input
                type="text"
                placeholder="Mtr / Nos / Kg"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Rate (₹) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={formData.rate}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    rate: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none font-medium"
              />
            </div>
          </div>

          {/* Real-time Calculated Total Box */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
            <span className="text-slate-600 font-medium">Calculated Material Total:</span>
            <span className="text-sm font-bold text-slate-900">
              {formatINR(totalCalculated)}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Supplier / Vendor</label>
              <input
                type="text"
                placeholder="e.g. PowerTech Supplies"
                value={formData.supplier || ""}
                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Payment Status</label>
              <select
                value={formData.payment_status}
                onChange={(e) => setFormData({ ...formData, payment_status: e.target.value as any })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-white font-medium"
              >
                <option value="PENDING">Pending Payment</option>
                <option value="PAID">Fully Paid</option>
                <option value="PARTIALLY PAID">Partially Paid</option>
              </select>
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
              <label className="text-xs font-semibold text-slate-700">Notes / Invoice Ref</label>
              <input
                type="text"
                placeholder="Challan # / Delivery note"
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
              <span>{material ? "Save Changes" : "Add Material"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
