"use client";

import React, { useState, useMemo } from "react";
import { DashboardData, ProjectStatus } from "@/types/dashboard";
import { KPISummaryGrid } from "./KPISummaryGrid";
import { QuickActionBar } from "./QuickActionBar";
import { ProjectCard } from "./ProjectCard";
import { ProjectComparisonTable } from "./ProjectComparisonTable";
import { CombinedProjectsSummary } from "./CombinedProjectsSummary";
import { CompanyCostsSection } from "./CompanyCostsSection";
import { AttendanceSummaryCard } from "./AttendanceSummaryCard";
import { RecentActivityFeed } from "./RecentActivityFeed";
import { Container } from "@/components/ui/Container";
import {
  calculateProjectFinancials,
  calculateCombinedProjectsFinancials,
  calculateCompanyCostsFinancials,
} from "@/lib/calculations";
import {
  Building2,
  Calendar,
  Filter,
  Search,
  Sparkles,
  Layers,
  FolderOpen,
  Info,
} from "lucide-react";

interface DashboardClientViewProps {
  initialData: DashboardData;
}

type DatePeriod = "ALL" | "TODAY" | "THIS_MONTH" | "LAST_MONTH" | "THIS_YEAR";

export function DashboardClientView({ initialData }: DashboardClientViewProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<DatePeriod>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Helper function to check if a date string falls within selected period
  const isDateInPeriod = (dateStr: string | null | undefined, period: DatePeriod): boolean => {
    if (period === "ALL" || !dateStr) return true;
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return true;

    const now = new Date();
    const todayStr = now.toISOString().split("T")[0];

    if (period === "TODAY") {
      return dateStr.startsWith(todayStr);
    }

    if (period === "THIS_MONTH") {
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    }

    if (period === "LAST_MONTH") {
      const lastMonth = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
      const year = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
      return d.getFullYear() === year && d.getMonth() === lastMonth;
    }

    if (period === "THIS_YEAR") {
      return d.getFullYear() === now.getFullYear();
    }

    return true;
  };

  // Recalculate filtered data dynamically
  const filteredData = useMemo(() => {
    if (selectedPeriod === "ALL" && statusFilter === "ALL" && !searchQuery.trim()) {
      return initialData;
    }

    // Filter projects by search and status
    const matchedProjects = initialData.projects.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.customer?.company_name || p.customer?.name || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" || p.status.toUpperCase() === statusFilter.toUpperCase();

      return matchesSearch && matchesStatus;
    });

    // Recompute project financials with date filter applied to underlying transaction records
    const recomputedProjects = matchedProjects.map((p) => {
      const filteredInvoices = p.invoices.filter((inv) =>
        isDateInPeriod(inv.date, selectedPeriod)
      );
      const filteredInvoiceIds = new Set(filteredInvoices.map((inv) => inv.id));
      const filteredPayments = p.payments.filter(
        (pay) =>
          isDateInPeriod(pay.date, selectedPeriod) &&
          ((pay.invoice_id && filteredInvoiceIds.has(pay.invoice_id)) || !pay.invoice_id)
      );
      const filteredMaterials = p.materials.filter((mat) =>
        isDateInPeriod(mat.date, selectedPeriod)
      );
      const filteredLabour = p.labourRecords.filter((lab) =>
        isDateInPeriod(lab.date, selectedPeriod)
      );
      const filteredExpenses = p.expenses.filter((exp) =>
        isDateInPeriod(exp.date, selectedPeriod)
      );
      const filteredSalaries = p.salaries.filter((sal) => {
        // month is YYYY-MM
        if (selectedPeriod === "ALL") return true;
        const [yearStr, monthStr] = sal.month.split("-");
        const salDate = `${yearStr}-${monthStr}-01`;
        return isDateInPeriod(salDate, selectedPeriod);
      });

      const financials = calculateProjectFinancials(
        p,
        filteredInvoices,
        filteredPayments,
        filteredMaterials,
        filteredLabour,
        filteredExpenses,
        filteredSalaries
      );

      return {
        ...p,
        financials,
        invoices: filteredInvoices,
        payments: filteredPayments,
        materials: filteredMaterials,
        labourRecords: filteredLabour,
        expenses: filteredExpenses,
        salaries: filteredSalaries,
      };
    });

    // Combined rollup
    const combined = calculateCombinedProjectsFinancials(recomputedProjects);

    // Filter company costs
    const filteredUnassignedSalaries = initialData.companyCosts.salaryRecords.filter((s) => {
      if (selectedPeriod === "ALL") return true;
      const [yearStr, monthStr] = s.month.split("-");
      const sDate = `${yearStr}-${monthStr}-01`;
      return isDateInPeriod(sDate, selectedPeriod);
    });

    const filteredGeneralExpenses = initialData.companyCosts.generalExpenseRecords.filter((e) =>
      isDateInPeriod(e.date, selectedPeriod)
    );

    const companyCosts = calculateCompanyCostsFinancials(
      filteredUnassignedSalaries,
      filteredGeneralExpenses
    );

    return {
      ...initialData,
      projects: recomputedProjects,
      combined,
      companyCosts,
    };
  }, [initialData, selectedPeriod, statusFilter, searchQuery]);

  return (
    <div className="space-y-8 pb-16">
      {/* Top Filter & Period Control Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Search & Status Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px]">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search projects or clients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-navy-900 bg-slate-50 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-brand-navy-900"
            >
              <option value="ALL">All Project Statuses</option>
              <option value="ONGOING">Active / Ongoing</option>
              <option value="PENDING">Planned / Pending</option>
              <option value="COMPLETED">Completed</option>
              <option value="ON_HOLD">On Hold</option>
            </select>
          </div>
        </div>

        {/* Date Period Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1 hidden sm:inline">
            Period:
          </span>
          {[
            { id: "ALL", label: "All Time" },
            { id: "TODAY", label: "Today" },
            { id: "THIS_MONTH", label: "This Month" },
            { id: "LAST_MONTH", label: "Last Month" },
            { id: "THIS_YEAR", label: "This Year" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedPeriod(tab.id as DatePeriod)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                selectedPeriod === tab.id
                  ? "bg-brand-navy-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Action Navigation Bar */}
      <QuickActionBar />

      {/* Top Business KPI Grid */}
      <section aria-label="Business Key Performance Indicators">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Business Summary Overview
          </h2>
          <span className="text-[11px] font-medium text-slate-400">
            Calculated from live company records
          </span>
        </div>
        <KPISummaryGrid combined={filteredData.combined} />
      </section>

      {/* SECTION: PROJECT-CENTRIC BREAKDOWN */}
      <section aria-label="Project-Centric Cost and Profit Breakdown" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-brand-navy-900" />
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Project-Centric Financial Workspaces
              </h2>
              <p className="text-xs text-slate-500">
                Detailed cost, invoicing, labour wages, support expenses, and estimated profit per project.
              </p>
            </div>
          </div>

          <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full self-start sm:self-auto">
            {filteredData.projects.length} {filteredData.projects.length === 1 ? "Project Workspace" : "Project Workspaces"}
          </span>
        </div>

        {filteredData.projects.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-8 sm:p-12 text-center space-y-3">
            <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <FolderOpen className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              No Projects Recorded Yet
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              When your team adds project contracts and records materials, labour, or invoices, they will automatically appear here with full project-centric breakdowns.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredData.projects.map((project, idx) => (
              <ProjectCard
                key={project.id}
                project={project}
                defaultExpanded={idx === 0 && filteredData.projects.length <= 2}
              />
            ))}
          </div>
        )}
      </section>

      {/* SECTION: PROJECT COMPARISON MATRIX */}
      {filteredData.projects.length > 0 && (
        <section aria-label="Project Comparison Matrix">
          <ProjectComparisonTable projects={filteredData.projects} />
        </section>
      )}

      {/* SECTION: ALL PROJECTS COMBINED ROLLUP */}
      <section aria-label="All Projects Combined Rollup">
        <CombinedProjectsSummary combined={filteredData.combined} />
      </section>

      {/* SECTION: SEPARATE COMPANY OVERHEADS */}
      <section aria-label="Company Overheads and Segregated Costs">
        <CompanyCostsSection companyCosts={filteredData.companyCosts} />
      </section>

      {/* SECTION: ATTENDANCE & RECENT ACTIVITY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AttendanceSummaryCard summary={filteredData.attendanceSummary} />
        <RecentActivityFeed activities={filteredData.recentActivities} />
      </div>
    </div>
  );
}
