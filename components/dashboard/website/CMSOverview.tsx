"use client";

import React from "react";
import Link from "next/link";
import {
  Globe,
  Building2,
  Wrench,
  FolderKanban,
  FileText,
  PhoneCall,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
} from "lucide-react";

interface CMSOverviewProps {
  stats: {
    profilePublished: boolean;
    worksCount: number;
    worksPublishedCount: number;
    showcasesCount: number;
    showcasesPublishedCount: number;
    aboutPublished: boolean;
    contactPublished: boolean;
  };
}

export function CMSOverview({ stats }: CMSOverviewProps) {
  const modules = [
    {
      title: "Company Profile",
      description: "Official identity, legal GSTIN/CIN disclosures, and corporate headline.",
      href: "/dashboard/website/profile",
      icon: Building2,
      color: "text-blue-700 bg-blue-50 border-blue-100",
      status: stats.profilePublished ? "Published" : "Draft",
      isPublished: stats.profilePublished,
      detail: "1 Official Profile Record",
    },
    {
      title: "Works & Services",
      description: "Engineering services (Solar EPC, HT/LT Substations, O&M, Audits).",
      href: "/dashboard/website/works",
      icon: Wrench,
      color: "text-emerald-700 bg-emerald-50 border-emerald-100",
      status: `${stats.worksPublishedCount}/${stats.worksCount} Published`,
      isPublished: stats.worksPublishedCount > 0,
      detail: `${stats.worksCount} Active Offerings`,
    },
    {
      title: "Project Showcase",
      description: "Public portfolio items with technical specs, capacity, and deliverables.",
      href: "/dashboard/website/projects",
      icon: FolderKanban,
      color: "text-amber-700 bg-amber-50 border-amber-100",
      status: `${stats.showcasesPublishedCount}/${stats.showcasesCount} Published`,
      isPublished: stats.showcasesPublishedCount > 0,
      detail: `${stats.showcasesCount} Showcase Items`,
    },
    {
      title: "About Page",
      description: "Mission, vision, milestone timeline, and verified leadership team.",
      href: "/dashboard/website/about",
      icon: FileText,
      color: "text-indigo-700 bg-indigo-50 border-indigo-100",
      status: stats.aboutPublished ? "Published" : "Draft",
      isPublished: stats.aboutPublished,
      detail: "Corporate Narrative",
    },
    {
      title: "Contact & Offices",
      description: "Direct email channels, phone hotlines, and registered office address.",
      href: "/dashboard/website/contact",
      icon: PhoneCall,
      color: "text-teal-700 bg-teal-50 border-teal-100",
      status: stats.contactPublished ? "Published" : "Draft",
      isPublished: stats.contactPublished,
      detail: "Office & Helplines",
    },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold tracking-wide uppercase">
              Staff CMS System
            </span>
            <span className="text-slate-400 text-xs">• Live Instant Revalidation</span>
          </div>
          <h2 className="text-xl font-bold">Public Website Content Management</h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Curate and publish approved corporate information, engineering capabilities, and project showcases to the public website. Changes take effect immediately upon publishing.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-sm border border-white/15 transition-colors cursor-pointer"
          >
            <span>View Public Site</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Security Architecture Note */}
      <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200/80 text-blue-900 text-xs flex items-start gap-3">
        <ShieldCheck className="h-5 w-5 text-blue-700 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <span className="font-bold">Strict ERP Data Isolation:</span>
          <p className="text-slate-600 text-[11px] leading-relaxed">
            The public website reads exclusively from dedicated <code className="bg-blue-100/80 px-1 py-0.5 rounded text-blue-800 font-mono">public_*</code> tables. Private financial figures (contract amounts, invoices, payments, margins, worker rates, salaries) are completely segregated and unreachable from public visitors.
          </p>
        </div>
      </div>

      {/* Module Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {modules.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.href}
              href={mod.href}
              className="group p-5 rounded-xl border border-slate-200 bg-white hover:border-blue-300 hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div
                    className={`h-10 w-10 rounded-lg flex items-center justify-center border ${mod.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                      mod.isPublished
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {mod.isPublished ? (
                      <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                    ) : (
                      <Clock className="h-3 w-3 text-amber-600" />
                    )}
                    {mod.status}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {mod.description}
                  </p>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="font-medium text-[11px]">{mod.detail}</span>
                <span className="font-semibold text-blue-600 group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                  Manage <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
