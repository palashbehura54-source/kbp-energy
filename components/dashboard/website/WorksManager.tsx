"use client";

import React, { useState } from "react";
import { PublicCompanyWork } from "@/types/cms";
import { saveCompanyWork, deleteCompanyWork } from "@/lib/actions/website-cms";
import {
  Briefcase,
  Plus,
  Edit2,
  Trash2,
  Send,
  Loader2,
  CheckCircle2,
  Zap,
  Sun,
  ShieldCheck,
  Building2,
  Eye,
  EyeOff,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface WorksManagerProps {
  initialWorks: PublicCompanyWork[];
}

export function WorksManager({ initialWorks }: WorksManagerProps) {
  const router = useRouter();
  const [works, setWorks] = useState<PublicCompanyWork[]>(initialWorks);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWork, setEditingWork] = useState<Partial<PublicCompanyWork> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const openNewModal = () => {
    setEditingWork({
      title: "",
      slug: "",
      category: "Renewable Energy",
      short_summary: "",
      full_content: "",
      icon_name: "Zap",
      display_order: works.length + 1,
      is_active: true,
      is_published: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (work: PublicCompanyWork) => {
    setEditingWork({ ...work });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWork?.title || !editingWork?.short_summary) return;
    setSaving(true);
    setMessage(null);

    try {
      await saveCompanyWork(editingWork);
      setIsModalOpen(false);
      setMessage({ type: "success", text: "Service / Work record saved successfully." });
      router.refresh();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Failed to save work." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to remove this service from the website?")) return;
    setDeletingId(id);
    setMessage(null);

    try {
      await deleteCompanyWork(id);
      setWorks((prev) => prev.filter((w) => w.id !== id));
      setMessage({ type: "success", text: "Service record removed from website." });
      router.refresh();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Failed to delete work." });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100">
            <Briefcase className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Company Works &amp; Services</h3>
            <p className="text-xs text-slate-500">
              Approved corporate engineering capabilities displayed on the public website.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openNewModal}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand-navy-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-2xs cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5 text-emerald-400" />
          <span>Add Service / Work</span>
        </button>
      </div>

      {message && (
        <div
          className={`p-3 rounded-lg text-xs flex items-center gap-2 ${
            message.type === "success"
              ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
              : "bg-red-50 border border-red-200 text-red-700"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{message.text}</span>
        </div>
      )}

      {/* Works Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {works.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wide bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                    {item.category}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 mt-1">{item.title}</h4>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      item.is_published
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {item.is_published ? "PUBLISHED" : "DRAFT"}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{item.short_summary}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] font-mono text-slate-400">Order: #{item.display_order}</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEditModal(item)}
                  className="p-1.5 rounded-md hover:bg-slate-100 text-slate-600 hover:text-slate-900 cursor-pointer"
                  title="Edit Service"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={deletingId === item.id}
                  onClick={() => handleDelete(item.id)}
                  className="p-1.5 rounded-md hover:bg-red-50 text-slate-400 hover:text-red-600 cursor-pointer disabled:opacity-50"
                  title="Delete Service"
                >
                  {deletingId === item.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Create Modal */}
      {isModalOpen && editingWork && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingWork.id ? "Edit Company Work / Service" : "Add New Company Work"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Service Title</label>
                <input
                  type="text"
                  required
                  value={editingWork.title || ""}
                  onChange={(e) => setEditingWork({ ...editingWork, title: e.target.value })}
                  placeholder="e.g. Solar EPC & Rooftop Power"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <input
                    type="text"
                    required
                    value={editingWork.category || ""}
                    onChange={(e) => setEditingWork({ ...editingWork, category: e.target.value })}
                    placeholder="e.g. Renewable Energy"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Display Order</label>
                  <input
                    type="number"
                    value={editingWork.display_order ?? 0}
                    onChange={(e) =>
                      setEditingWork({ ...editingWork, display_order: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Short Summary (Homepage Card)</label>
                <textarea
                  rows={2}
                  required
                  value={editingWork.short_summary || ""}
                  onChange={(e) => setEditingWork({ ...editingWork, short_summary: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Description / Scope</label>
                <textarea
                  rows={3}
                  value={editingWork.full_content || ""}
                  onChange={(e) => setEditingWork({ ...editingWork, full_content: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
                />
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingWork.is_published ?? true}
                    onChange={(e) => setEditingWork({ ...editingWork, is_published: e.target.checked })}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="font-semibold text-slate-700">Published to Website</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-2xs disabled:opacity-50"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save Service</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
