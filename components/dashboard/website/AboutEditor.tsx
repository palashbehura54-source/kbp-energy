"use client";

import React, { useState } from "react";
import { PublicAboutContent, MilestoneItem, LeadershipItem } from "@/types/cms";
import { saveAboutContent } from "@/lib/actions/website-cms";
import {
  FileText,
  Save,
  Send,
  Loader2,
  CheckCircle2,
  Plus,
  Trash2,
  Sparkles,
  Calendar,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface AboutEditorProps {
  initialAbout: PublicAboutContent;
}

export function AboutEditor({ initialAbout }: AboutEditorProps) {
  const router = useRouter();
  const [about, setAbout] = useState<PublicAboutContent>(initialAbout);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // New Milestone State
  const [newMilestone, setNewMilestone] = useState<MilestoneItem>({
    year: "",
    title: "",
    description: "",
  });

  // New Leadership State
  const [newLeader, setNewLeader] = useState<LeadershipItem>({
    name: "",
    role: "",
    bio: "",
  });

  const handleSave = async (publishStatus: boolean) => {
    setSaving(true);
    setMessage(null);

    try {
      await saveAboutContent({
        ...about,
        is_published: publishStatus,
      });

      setAbout((prev) => ({
        ...prev,
        is_published: publishStatus,
        published_at: publishStatus ? new Date().toISOString() : prev.published_at,
      }));

      setMessage({
        type: "success",
        text: publishStatus
          ? "About page published successfully! Public website updated."
          : "About page draft saved.",
      });

      router.refresh();
    } catch (err: any) {
      setMessage({
        type: "error",
        text: err.message || "Failed to save about content.",
      });
    } finally {
      setSaving(false);
    }
  };

  const addMilestone = () => {
    if (!newMilestone.year || !newMilestone.title) return;
    setAbout((prev) => ({
      ...prev,
      company_milestones: [...(prev.company_milestones || []), newMilestone],
    }));
    setNewMilestone({ year: "", title: "", description: "" });
  };

  const removeMilestone = (idx: number) => {
    setAbout((prev) => ({
      ...prev,
      company_milestones: (prev.company_milestones || []).filter((_, i) => i !== idx),
    }));
  };

  const addLeader = () => {
    if (!newLeader.name || !newLeader.role) return;
    setAbout((prev) => ({
      ...prev,
      leadership_team: [...(prev.leadership_team || []), newLeader],
    }));
    setNewLeader({ name: "", role: "", bio: "" });
  };

  const removeLeader = (idx: number) => {
    setAbout((prev) => ({
      ...prev,
      leadership_team: (prev.leadership_team || []).filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center border border-indigo-100">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">About Page Content</h3>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  about.is_published
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-700 border border-amber-200"
                }`}
              >
                {about.is_published ? "PUBLISHED" : "DRAFT"}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Manage corporate narrative, verified leadership, mission, vision, and milestones.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(false)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-50"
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

      {/* Main Form Fields */}
      <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-6">
        <h4 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-indigo-600" />
          <span>Hero & Overview</span>
        </h4>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Hero Headline
            </label>
            <input
              type="text"
              value={about.hero_headline || ""}
              onChange={(e) => setAbout({ ...about, hero_headline: e.target.value })}
              placeholder="e.g., Pioneering Sustainable Solar & High-Voltage Power Infrastructure in Odisha"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Hero Subheadline / Executive Summary
            </label>
            <textarea
              rows={2}
              value={about.hero_subheadline || ""}
              onChange={(e) => setAbout({ ...about, hero_subheadline: e.target.value })}
              placeholder="e.g., Delivering end-to-end EPC solutions for industrial, commercial, and utility-scale energy projects since 2017."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mission Statement
              </label>
              <textarea
                rows={3}
                value={about.mission_statement || ""}
                onChange={(e) => setAbout({ ...about, mission_statement: e.target.value })}
                placeholder="Our mission is to accelerate clean energy adoption..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Vision Statement
              </label>
              <textarea
                rows={3}
                value={about.vision_statement || ""}
                onChange={(e) => setAbout({ ...about, vision_statement: e.target.value })}
                placeholder="To be the premier renewable engineering and electrical EPC partner..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Founder / Leadership Message
            </label>
            <textarea
              rows={3}
              value={about.founder_message || ""}
              onChange={(e) => setAbout({ ...about, founder_message: e.target.value })}
              placeholder="At KBP Energy, we believe in engineering excellence and unwavering commitment to quality..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>
        </div>

        {/* Milestones Section */}
        <div className="pt-4 border-t border-slate-100 space-y-4">
          <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="h-4 w-4 text-indigo-600" />
            <span>Company Milestones & Journey</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200">
            <input
              type="text"
              placeholder="Year (e.g. 2017)"
              value={newMilestone.year}
              onChange={(e) => setNewMilestone({ ...newMilestone, year: e.target.value })}
              className="px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
            />
            <input
              type="text"
              placeholder="Milestone Title"
              value={newMilestone.title}
              onChange={(e) => setNewMilestone({ ...newMilestone, title: e.target.value })}
              className="px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Description"
                value={newMilestone.description}
                onChange={(e) => setNewMilestone({ ...newMilestone, description: e.target.value })}
                className="flex-1 px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
              />
              <button
                type="button"
                onClick={addMilestone}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-semibold cursor-pointer shrink-0"
              >
                Add
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {(about.company_milestones || []).map((m, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-white text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                    {m.year}
                  </span>
                  <div>
                    <span className="font-semibold text-slate-800">{m.title}</span>
                    {m.description && <span className="text-slate-500 ml-2">— {m.description}</span>}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeMilestone(idx)}
                  className="text-slate-400 hover:text-rose-600 p-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Leadership Team Section */}
        <div className="pt-4 border-t border-slate-100 space-y-4">
          <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Users className="h-4 w-4 text-indigo-600" />
            <span>Key Leadership & Management</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200">
            <input
              type="text"
              placeholder="Full Name"
              value={newLeader.name}
              onChange={(e) => setNewLeader({ ...newLeader, name: e.target.value })}
              className="px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
            />
            <input
              type="text"
              placeholder="Designation / Role"
              value={newLeader.role}
              onChange={(e) => setNewLeader({ ...newLeader, role: e.target.value })}
              className="px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Brief Background"
                value={newLeader.bio}
                onChange={(e) => setNewLeader({ ...newLeader, bio: e.target.value })}
                className="flex-1 px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
              />
              <button
                type="button"
                onClick={addLeader}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-semibold cursor-pointer shrink-0"
              >
                Add
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {(about.leadership_team || []).map((l, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-white text-xs"
              >
                <div>
                  <span className="font-bold text-slate-900">{l.name}</span>
                  <span className="text-slate-500 ml-2 font-medium">({l.role})</span>
                  {l.bio && <p className="text-slate-500 text-[11px] mt-0.5">{l.bio}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => removeLeader(idx)}
                  className="text-slate-400 hover:text-rose-600 p-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
