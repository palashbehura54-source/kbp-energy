"use client";

import React, { useState } from "react";
import { PublicContactContent } from "@/types/cms";
import { saveContactContent } from "@/lib/actions/website-cms";
import {
  PhoneCall,
  Save,
  Send,
  Loader2,
  CheckCircle2,
  Mail,
  MapPin,
  Clock,
  Globe,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface ContactEditorProps {
  initialContact: PublicContactContent;
}

export function ContactEditor({ initialContact }: ContactEditorProps) {
  const router = useRouter();
  const [contact, setContact] = useState<PublicContactContent>(initialContact);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSave = async (publishStatus: boolean) => {
    setSaving(true);
    setMessage(null);

    try {
      await saveContactContent({
        ...contact,
        is_published: publishStatus,
      });

      setContact((prev) => ({
        ...prev,
        is_published: publishStatus,
        published_at: publishStatus ? new Date().toISOString() : prev.published_at,
      }));

      setMessage({
        type: "success",
        text: publishStatus
          ? "Contact information published successfully! Public website updated."
          : "Contact information draft saved.",
      });

      router.refresh();
    } catch (err: any) {
      setMessage({
        type: "error",
        text: err.message || "Failed to save contact information.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center border border-teal-100">
            <PhoneCall className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">Contact Details & Office Locations</h3>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  contact.is_published
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-700 border border-amber-200"
                }`}
              >
                {contact.is_published ? "PUBLISHED" : "DRAFT"}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Manage public phone numbers, email channels, registered office, and working hours.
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

      {/* Main Form */}
      <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              <span>Primary Email</span>
            </label>
            <input
              type="email"
              value={contact.primary_email || ""}
              onChange={(e) => setContact({ ...contact, primary_email: e.target.value })}
              placeholder="e.g., info@kbpenergy.com"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              <span>Business Inquiries Email</span>
            </label>
            <input
              type="email"
              value={contact.inquiry_email || ""}
              onChange={(e) => setContact({ ...contact, inquiry_email: e.target.value })}
              placeholder="e.g., projects@kbpenergy.com"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              <PhoneCall className="h-3.5 w-3.5 text-slate-400" />
              <span>Primary Phone</span>
            </label>
            <input
              type="text"
              value={contact.primary_phone || ""}
              onChange={(e) => setContact({ ...contact, primary_phone: e.target.value })}
              placeholder="e.g., +91 94370 00000"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              <PhoneCall className="h-3.5 w-3.5 text-slate-400" />
              <span>Secondary / Site Helpline</span>
            </label>
            <input
              type="text"
              value={contact.secondary_phone || ""}
              onChange={(e) => setContact({ ...contact, secondary_phone: e.target.value })}
              placeholder="e.g., +91 674 2000000"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              <span>Registered Office Address</span>
            </label>
            <textarea
              rows={3}
              value={contact.registered_office_address || ""}
              onChange={(e) =>
                setContact({ ...contact, registered_office_address: e.target.value })
              }
              placeholder="Registered corporate office location in Bhubaneswar, Odisha..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              <span>Site & Operational Office Address (Optional)</span>
            </label>
            <textarea
              rows={3}
              value={contact.site_office_address || ""}
              onChange={(e) => setContact({ ...contact, site_office_address: e.target.value })}
              placeholder="Field office or fabrication yard address..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              <span>Working Hours</span>
            </label>
            <input
              type="text"
              value={contact.working_hours || ""}
              onChange={(e) => setContact({ ...contact, working_hours: e.target.value })}
              placeholder="e.g., Monday – Saturday: 9:00 AM – 6:30 PM IST"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-slate-400" />
              <span>Google Maps Embed URL</span>
            </label>
            <input
              type="text"
              value={contact.google_maps_embed_url || ""}
              onChange={(e) => setContact({ ...contact, google_maps_embed_url: e.target.value })}
              placeholder="https://www.google.com/maps/embed?pb=..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
