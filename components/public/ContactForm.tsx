"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Send, CheckCircle2 } from "lucide-react";

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-8 text-center space-y-3">
        <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
        <h4 className="text-base font-bold text-emerald-900">Thank You for Reaching Out</h4>
        <p className="text-xs text-emerald-700 max-w-md mx-auto leading-relaxed">
          Your inquiry has been logged. Our engineering desk in Bhubaneswar will review your requirements and respond promptly.
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setSubmitted(false)}
          className="mt-2 text-xs"
        >
          Send Another Message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="name" className="block text-xs font-semibold text-slate-700 mb-1">
            Your Name / Company <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            required
            placeholder="e.g. Rahul Sharma"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand-navy-900 focus:outline-none focus:ring-1 focus:ring-brand-navy-900 bg-white"
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-xs font-semibold text-slate-700 mb-1">
            Phone Number <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            required
            placeholder="+91 94370 00000"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand-navy-900 focus:outline-none focus:ring-1 focus:ring-brand-navy-900 bg-white"
          />
        </div>
      </div>

      <div>
        <label htmlFor="email" className="block text-xs font-semibold text-slate-700 mb-1">
          Official Email Address <span className="text-red-500">*</span>
        </label>
        <input
          type="email"
          id="email"
          name="email"
          required
          placeholder="name@company.com"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand-navy-900 focus:outline-none focus:ring-1 focus:ring-brand-navy-900 bg-white"
        />
      </div>

      <div>
        <label htmlFor="category" className="block text-xs font-semibold text-slate-700 mb-1">
          Inquiry Type
        </label>
        <select
          id="category"
          name="category"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-brand-navy-900 focus:outline-none focus:ring-1 focus:ring-brand-navy-900 bg-white"
        >
          <option value="commercial-solar">Commercial / Industrial Solar EPC</option>
          <option value="ground-mount">Ground-Mount Solar Power Plant</option>
          <option value="substation">Substation / HT Electrical Transmission</option>
          <option value="operations-maintenance">Operations &amp; Maintenance (O&amp;M)</option>
          <option value="general-inquiry">General Contracting Inquiry</option>
        </select>
      </div>

      <div>
        <label htmlFor="message" className="block text-xs font-semibold text-slate-700 mb-1">
          Project Scope &amp; Requirements <span className="text-red-500">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={4}
          placeholder="Describe your site location, estimated capacity/load, and preferred timeline..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand-navy-900 focus:outline-none focus:ring-1 focus:ring-brand-navy-900 bg-white"
        />
      </div>

      <button
        type="submit"
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 py-2.5 text-xs font-semibold text-white shadow-2xs hover:bg-emerald-700 transition-colors cursor-pointer"
      >
        <Send className="h-3.5 w-3.5" />
        <span>Submit Official Inquiry</span>
      </button>
    </form>
  );
}
