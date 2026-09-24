"use client";

import React, { useState } from "react";
import { PublicProjectShowcase } from "@/types/cms";
import { saveProjectShowcase, deleteProjectShowcase } from "@/lib/actions/website-cms";
import {
  FolderKanban,
  Plus,
  Edit2,
  Trash2,
  Save,
  Send,
  Loader2,
  CheckCircle2,
  X,
  Star,
  MapPin,
  Zap,
  ShieldCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface InternalProjectOption {
  id: string;
  name: string;
  code?: string | null;
}

interface ProjectShowcaseManagerProps {
  initialShowcases: PublicProjectShowcase[];
  internalProjects?: InternalProjectOption[];
}

export function ProjectShowcaseManager({
  initialShowcases,
  internalProjects = [],
}: ProjectShowcaseManagerProps) {
  const router = useRouter();
  const [showcases, setShowcases] = useState<PublicProjectShowcase[]>(initialShowcases);
  const [editingShowcase, setEditingShowcase] = useState<Partial<PublicProjectShowcase> | null>(null);
  const [highlightInput, setHighlightInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const startNew = () => {
    setEditingShowcase({
      public_title: "",
      slug: "",
      category: "Industrial Rooftop Solar",
      public_location: "Odisha, India",
      system_capacity: "1.0 MWp",
      client_industry: "Industrial Manufacturing",
      scope_description: "",
      highlights: [],
      display_order: showcases.length + 1,
      is_featured: false,
      is_published: true,
      internal_project_id: null,
      completion_date_label: "Completed 2024",
    });
    setHighlightInput("");
  };

  const handleAddHighlight = () => {
    if (!highlightInput.trim() || !editingShowcase) return;
    setEditingShowcase({
      ...editingShowcase,
      highlights: [...(editingShowcase.highlights || []), highlightInput.trim()],
    });
    setHighlightInput("");
  };

  const handleRemoveHighlight = (idx: number) => {
    if (!editingShowcase) return;
    setEditingShowcase({
      ...editingShowcase,
      highlights: (editingShowcase.highlights || []).filter((_, i) => i !== idx),
    });
  };

  const handleSave = async (publishStatus: boolean) => {
    if (!editingShowcase || !editingShowcase.public_title?.trim()) {
      setMessage({ type: "error", text: "Project Title is required." });
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const payload: Partial<PublicProjectShowcase> = {
        ...editingShowcase,
        is_published: publishStatus,
      };

      await saveProjectShowcase(payload);

      setMessage({
        type: "success",
        text: publishStatus
          ? "Project Showcase published to public website!"
          : "Project Showcase draft saved.",
      });

      setEditingShowcase(null);
      router.refresh();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Failed to save project showcase." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to remove this project showcase from the public website?")) return;

    setDeletingId(id);
    setMessage(null);

    try {
      await deleteProjectShowcase(id);
      setShowcases((prev) => prev.filter((s) => s.id !== id));
      setMessage({ type: "success", text: "Project showcase removed." });
      router.refresh();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Failed to delete showcase." });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-100">
            <FolderKanban className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Public Project Showcase</h3>
            <p className="text-xs text-slate-500">
              Curate customer-facing project portfolio. Zero financial data is ever exposed.
            </p>
          </div>
        </div>

        {!editingShowcase && (
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Showcase Item</span>
          </button>
        )}
      </div>

      {message && (
        <div
          className={`p-3 rounded-lg text-xs font-medium flex items-center gap-2 ${
            message.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-800 border border-rose-200"
          }`}
        >
          {message.type === "success" && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Editor Modal / Inline Card */}
      {editingShowcase && (
        <div className="p-6 rounded-xl border border-blue-200 bg-blue-50/20 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-blue-100 pb-4">
            <div>
              <h4 className="text-base font-bold text-slate-900">
                {editingShowcase.id ? "Edit Project Showcase" : "Create New Project Showcase"}
              </h4>
              <p className="text-xs text-slate-500">
                Configure approved public engineering specifications and highlight bullets.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditingShowcase(null)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Public Title *
              </label>
              <input
                type="text"
                value={editingShowcase.public_title || ""}
                onChange={(e) => setEditingShowcase({ ...editingShowcase, public_title: e.target.value })}
                placeholder="e.g., 1.2 MWp Rooftop Solar Installation"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <input
                type="text"
                value={editingShowcase.category || ""}
                onChange={(e) => setEditingShowcase({ ...editingShowcase, category: e.target.value })}
                placeholder="e.g., Industrial Solar, Grid Substation"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Public Location
              </label>
              <input
                type="text"
                value={editingShowcase.public_location || ""}
                onChange={(e) => setEditingShowcase({ ...editingShowcase, public_location: e.target.value })}
                placeholder="e.g., Angul Industrial Area, Odisha"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                System Capacity / Scope Size
              </label>
              <input
                type="text"
                value={editingShowcase.system_capacity || ""}
                onChange={(e) => setEditingShowcase({ ...editingShowcase, system_capacity: e.target.value })}
                placeholder="e.g., 1,200 kWp / 33kV"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Client Industry
              </label>
              <input
                type="text"
                value={editingShowcase.client_industry || ""}
                onChange={(e) => setEditingShowcase({ ...editingShowcase, client_industry: e.target.value })}
                placeholder="e.g., Steel Manufacturing, Institutional Campus"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Completion Label
              </label>
              <input
                type="text"
                value={editingShowcase.completion_date_label || ""}
                onChange={(e) => setEditingShowcase({ ...editingShowcase, completion_date_label: e.target.value })}
                placeholder="e.g., Commissioned Q1 2024"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              />
            </div>

            {internalProjects.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Link to Internal Project (Optional, for staff reference only)
                </label>
                <select
                  value={editingShowcase.internal_project_id || ""}
                  onChange={(e) =>
                    setEditingShowcase({
                      ...editingShowcase,
                      internal_project_id: e.target.value || null,
                    })
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="">-- No Internal Link --</option>
                  {internalProjects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} {p.code ? `(${p.code})` : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Display Order</label>
              <input
                type="number"
                value={editingShowcase.display_order ?? 0}
                onChange={(e) => setEditingShowcase({ ...editingShowcase, display_order: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Public Scope Description *
            </label>
            <textarea
              rows={3}
              value={editingShowcase.scope_description || ""}
              onChange={(e) => setEditingShowcase({ ...editingShowcase, scope_description: e.target.value })}
              placeholder="Describe the engineering scope, execution challenges overcome, and environmental/power impact..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>

          {/* Highlights */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Technical Highlights & Key Deliverables
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={highlightInput}
                onChange={(e) => setHighlightInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddHighlight();
                  }
                }}
                placeholder="e.g., Tier-1 Mono PERC modules with 98.6% inverter efficiency"
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              />
              <button
                type="button"
                onClick={handleAddHighlight}
                className="px-3 py-2 bg-slate-800 text-white rounded-lg text-xs font-semibold hover:bg-slate-900 cursor-pointer"
              >
                Add
              </button>
            </div>

            {editingShowcase.highlights && editingShowcase.highlights.length > 0 && (
              <div className="space-y-1.5 pt-2">
                {editingShowcase.highlights.map((h, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-700"
                  >
                    <span>• {h}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveHighlight(i)}
                      className="text-slate-400 hover:text-rose-600 p-0.5"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Featured & Published Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-blue-100">
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingShowcase.is_featured || false}
                  onChange={(e) => setEditingShowcase({ ...editingShowcase, is_featured: e.target.checked })}
                  className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4"
                />
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 text-amber-500" /> Feature on Homepage
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingShowcase.is_published ?? true}
                  onChange={(e) => setEditingShowcase({ ...editingShowcase, is_published: e.target.checked })}
                  className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                />
                <span className="text-xs font-semibold text-slate-700">Publicly Visible</span>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditingShowcase(null)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(false)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5 text-slate-500" />
                <span>Save Draft</span>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs cursor-pointer disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                <span>Publish to Website</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              <strong>Zero-Leakage Security:</strong> Financial data (invoices, material costs, payments, profit margins) are isolated and strictly excluded from public showcase endpoints.
            </span>
          </div>
        </div>
      )}

      {/* Showcases List */}
      <div className="space-y-3">
        {showcases.length === 0 ? (
          <div className="p-8 text-center rounded-xl border border-dashed border-slate-300 bg-white">
            <FolderKanban className="h-8 w-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-600">No project showcases configured.</p>
            <p className="text-[11px] text-slate-400 mt-1">
              Click &ldquo;Add Showcase Item&rdquo; to curate public solar and substation projects.
            </p>
          </div>
        ) : (
          showcases.map((showcase) => (
            <div
              key={showcase.id}
              className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 max-w-xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-mono font-bold text-slate-400">
                    #{showcase.display_order}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900">{showcase.public_title}</h4>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      showcase.is_published
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {showcase.is_published ? "PUBLISHED" : "DRAFT"}
                  </span>
                  {showcase.is_featured && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
                      <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> FEATURED
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                  {showcase.category && (
                    <span className="font-semibold text-slate-700">{showcase.category}</span>
                  )}
                  {showcase.system_capacity && (
                    <span className="flex items-center gap-1">
                      <Zap className="h-3 w-3 text-amber-600" /> {showcase.system_capacity}
                    </span>
                  )}
                  {showcase.public_location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-slate-400" /> {showcase.public_location}
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 line-clamp-2">{showcase.scope_description}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingShowcase(showcase)}
                  className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-colors cursor-pointer"
                  title="Edit Showcase"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={deletingId === showcase.id}
                  onClick={() => handleDelete(showcase.id)}
                  className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer disabled:opacity-50"
                  title="Delete Showcase"
                >
                  {deletingId === showcase.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
