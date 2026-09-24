import React from "react";
import { formatINR, formatPercentage } from "@/lib/formatters";
import { CombinedProjectsFinancials } from "@/types/dashboard";
import {
  FileText,
  CreditCard,
  Clock,
  Briefcase,
  TrendingUp,
  Receipt,
} from "lucide-react";

interface KPISummaryGridProps {
  combined: CombinedProjectsFinancials;
}

export function KPISummaryGrid({ combined }: KPISummaryGridProps) {
  const kpis = [
    {
      title: "TOTAL CONTRACT VALUE",
      value: formatINR(combined.totalContractValue),
      subtitle: `${combined.projectCount} ${
        combined.projectCount === 1 ? "Active Project" : "Projects Total"
      }`,
      icon: Briefcase,
      colorClass: "border-slate-200 bg-white text-slate-900",
      accentBadge: "bg-slate-100 text-slate-700",
      iconBg: "bg-slate-100 text-slate-700",
      borderTop: "border-t-4 border-t-slate-800",
    },
    {
      title: "TOTAL INVOICED",
      value: formatINR(combined.totalInvoiced),
      subtitle: "Billed to Customers",
      icon: FileText,
      colorClass: "border-blue-200 bg-white text-blue-950",
      accentBadge: "bg-blue-50 text-blue-700 border border-blue-200",
      iconBg: "bg-blue-50 text-blue-700",
      borderTop: "border-t-4 border-t-blue-600",
    },
    {
      title: "CASH RECEIVED",
      value: formatINR(combined.totalCashReceived),
      subtitle: "Actual Realized Collections",
      icon: CreditCard,
      colorClass: "border-emerald-200 bg-white text-emerald-950",
      accentBadge: "bg-emerald-50 text-emerald-700 border border-emerald-200",
      iconBg: "bg-emerald-50 text-emerald-700",
      borderTop: "border-t-4 border-t-emerald-600",
    },
    {
      title: "OUTSTANDING",
      value: formatINR(combined.totalOutstanding),
      subtitle: "Invoiced − Cash Received",
      icon: Clock,
      colorClass: "border-amber-200 bg-white text-amber-950",
      accentBadge: "bg-amber-50 text-amber-800 border border-amber-200",
      iconBg: "bg-amber-50 text-amber-700",
      borderTop: "border-t-4 border-t-amber-500",
    },
    {
      title: "TOTAL PROJECT COST",
      value: formatINR(combined.totalProjectCost),
      subtitle: "Materials, Labour, Salaries & Expenses",
      icon: Receipt,
      colorClass: "border-slate-200 bg-white text-slate-900",
      accentBadge: "bg-slate-100 text-slate-700 border border-slate-200",
      iconBg: "bg-slate-100 text-slate-700",
      borderTop: "border-t-4 border-t-slate-600",
    },
    {
      title: "ESTIMATED PROJECT PROFIT",
      value: formatINR(combined.combinedEstimatedProjectProfit),
      subtitle: `Contract Value − Project Costs (${formatPercentage(
        combined.averageProfitMarginPercentage
      )} margin)`,
      icon: TrendingUp,
      colorClass: "border-emerald-300 bg-white text-emerald-950",
      accentBadge: "bg-emerald-100 text-emerald-800 border border-emerald-300",
      iconBg: "bg-emerald-100 text-emerald-800",
      borderTop: "border-t-4 border-t-emerald-700",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
      {kpis.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <div
            key={kpi.title}
            className={`rounded-xl border p-5 shadow-xs transition-shadow hover:shadow-md ${kpi.colorClass} ${kpi.borderTop}`}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {kpi.title}
              </span>
              <div className={`p-2 rounded-lg ${kpi.iconBg}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>

            <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-1">
              {kpi.value}
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
              <span className="truncate">{kpi.subtitle}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
