"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Users,
  HardHat,
  CalendarCheck,
  FileText,
  CreditCard,
  Package,
  Landmark,
  Receipt,
  BarChart3,
  FileSpreadsheet,
  Globe,
} from "lucide-react";

export function PortalNav() {
  const pathname = usePathname();
  const [tooltip, setTooltip] = useState<string | null>(null);

  const activeLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/projects", label: "Projects", icon: Building2, exact: false },
    { href: "/dashboard/invoices", label: "Invoices", icon: FileText, exact: false },
    { href: "/dashboard/payments", label: "Payments", icon: CreditCard, exact: false },
    { href: "/dashboard/customers", label: "Customers", icon: Users, exact: false },
    { href: "/dashboard/materials", label: "Materials", icon: Package, exact: false },
    { href: "/dashboard/labour", label: "Labour Wages", icon: HardHat, exact: false },
    { href: "/dashboard/workers", label: "Workers", icon: Users, exact: false },
    { href: "/dashboard/attendance", label: "Attendance", icon: CalendarCheck, exact: false },
    { href: "/dashboard/expenses", label: "Expenses", icon: Receipt, exact: false },
    { href: "/dashboard/salaries", label: "Salaries", icon: Landmark, exact: false },
    { href: "/dashboard/exports", label: "Exports", icon: FileSpreadsheet, exact: false },
    { href: "/dashboard/website", label: "Website CMS", icon: Globe, exact: false },
  ];

  const comingSoonModules = [
    { label: "Reports", icon: BarChart3 },
  ];

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <nav className="border-b border-slate-200 bg-white shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between overflow-x-auto no-scrollbar py-2 gap-1 sm:gap-2">
          {/* Active Navigation Tabs */}
          <div className="flex items-center gap-1 shrink-0">
            {activeLinks.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    active
                      ? "bg-brand-navy-900 text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? "text-emerald-400" : "text-slate-500"}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="hidden xl:block h-5 w-px bg-slate-200 mx-1 shrink-0" />

          {/* Direct Excel Export Button */}
          <div className="flex items-center gap-1 shrink-0">
            <a
              href="/api/export/excel"
              download
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 hover:border-emerald-300 transition-all cursor-pointer whitespace-nowrap shadow-2xs"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
              <span>Export Excel</span>
            </a>
          </div>

          {/* Future Modules (Coming Soon) */}
          <div className="hidden xl:flex items-center gap-1 shrink-0">
            {comingSoonModules.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="relative group">
                  <button
                    type="button"
                    onClick={() => {
                      setTooltip(item.label);
                      setTimeout(() => setTooltip(null), 2500);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-medium text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Icon className="h-3 w-3 text-slate-400" />
                    <span>{item.label}</span>
                  </button>

                  {tooltip === item.label && (
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-30 bg-slate-900 text-white text-[10px] font-semibold py-0.5 px-2 rounded shadow-md whitespace-nowrap">
                      Coming Soon
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
