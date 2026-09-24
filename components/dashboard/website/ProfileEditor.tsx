"use client";

import React, { useState } from "react";
import { PublicCompanyProfile } from "@/types/cms";
import { saveCompanyProfile } from "@/lib/actions/website-cms";
import { Building2, Save, Send, Loader2, CheckCircle2, Globe } from "lucide-react";
import { useRouter } from "next/navigation";

interface ProfileEditorProps {
  initialProfile: PublicCompanyProfile;
}

export function ProfileEditor({ initialProfile }: ProfileEditorProps) {
  const router = useRouter();
  const [profile, setProfile] = useState<PublicCompanyProfile>(initialProfile);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSave = async (publishStatus: boolean) => {
    setSaving(true);
    setMessage(null);

    try {
      await saveCompanyProfile({
        ...profile,
        is_published: publishStatus,
      });

      setProfile((prev) => ({
        ...prev,
        is_published: publishStatus,
        published_at: publishStatus ? new Date().toISOString() : prev.published_at,
      }));

      setMessage({
        type: "success",
        text: publishStatus
          ? "Company Profile published successfully! Public website updated."
          : "Company Profile draft saved.",
      });

      router.refresh();
    } catch (err: any) {
      setMessage({
        type: "error",
        text: err.message || "Failed to save profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Top Status Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">Public Company Profile</h3>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  profile.is_published
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-700 border border-amber-200"
                }`}
              >
                {profile.is_published ? "PUBLISHED" : "DRAFT"}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Approved corporate identity displayed on homepage header &amp; official registrations.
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

      {/* Profile Form */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Official Company Name
          </label>
          <input
            type="text"
            value={profile.company_name}
            onChange={(e) => setProfile({ ...profile, company_name: e.target.value })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Tagline / Slogan
          </label>
          <input
            type="text"
            value={profile.tagline || ""}
            onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
            placeholder="e.g. Reliable Energy, Electrical & Engineering Solutions"
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Incorporation Year
            </label>
            <input
              type="text"
              value={profile.incorporation_year || ""}
              onChange={(e) => setProfile({ ...profile, incorporation_year: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Public GSTIN Display
            </label>
            <input
              type="text"
              value={profile.gstin_display || ""}
              onChange={(e) => setProfile({ ...profile, gstin_display: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 font-mono focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Public CIN Display
            </label>
            <input
              type="text"
              value={profile.cin_display || ""}
              onChange={(e) => setProfile({ ...profile, cin_display: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 font-mono focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Short Summary (Hero / Card Overview)
          </label>
          <textarea
            rows={2}
            value={profile.summary || ""}
            onChange={(e) => setProfile({ ...profile, summary: e.target.value })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Full Corporate Description (About / Narrative)
          </label>
          <textarea
            rows={4}
            value={profile.full_description || ""}
            onChange={(e) => setProfile({ ...profile, full_description: e.target.value })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
          />
        </div>
      </div>
    </div>
  );
}
