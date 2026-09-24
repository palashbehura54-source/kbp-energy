"use client";

import React from "react";
import Link from "next/link";
import {
  FileText,
  CreditCard,
  FolderPlus,
  Package,
  HardHat,
  CalendarCheck,
  Receipt,
  Users,
  Sparkles,
  Landmark,
  FileSpreadsheet,
} from "lucide-react";

export function QuickActionBar() {
  const directActions = [
    {
      label: "Projects",
      href: "/dashboard/projects",
      icon: FolderPlus,
      color: "text-brand-navy-900",
    },
    {
      label: "Invoices",
      href: "/dashboard/invoices",
      icon: FileText,
      color: "text-blue-600",
    },
    {
      label: "Payments",
      href: "/dashboard/payments",
      icon: CreditCard,
      color: "text-emerald-600",
    },
    {
      label: "Materials",
      href: "/dashboard/materials",
      icon: Package,
      color: "text-amber-600",
    },
    {
      label: "Labour Wages",
      href: "/dashboard/labour",
      icon: HardHat,
      color: "text-purple-700",
    },
    {
      label: "Expenses",
      href: "/dashboard/expenses",
      icon: Receipt,
      color: "text-blue-700",
    },
    {
      label: "Salaries",
      href: "/dashboard/salaries",
      icon: Landmark,
      color: "text-emerald-700",
    },
    {
      label: "Attendance",
      href: "/dashboard/attendance",
      icon: CalendarCheck,
      color: "text-teal-700",
    },
    {
      label: "Customers",
      href: "/dashboard/customers",
      icon: Users,
      color: "text-indigo-700",
    },
    {
      label: "Workers",
      href: "/dashboard/workers",
      icon: Users,
      color: "text-slate-700",
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-3 sm:p-4 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-emerald-600" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Quick Operational Navigation &amp; Exports
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/api/export/excel"
            download
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-2xs"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Download Full Excel (.xlsx)</span>
          </a>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
        {directActions.map((act) => {
          const Icon = act.icon;
          return (
            <Link
              key={act.label}
              href={act.href}
              className="w-full flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 hover:border-slate-300 transition-colors text-xs font-semibold shadow-2xs active:scale-[0.98]"
            >
              <Icon className={`h-3.5 w-3.5 ${act.color}`} />
              <span className="truncate">{act.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
