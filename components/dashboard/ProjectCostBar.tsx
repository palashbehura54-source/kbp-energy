import React from "react";
import { formatINR, formatPercentage } from "@/lib/formatters";
import { ProjectFinancials } from "@/types/dashboard";

interface ProjectCostBarProps {
  financials: ProjectFinancials;
}

export function ProjectCostBar({ financials }: ProjectCostBarProps) {
  const total = financials.totalProjectCost;

  if (total <= 0) {
    return (
      <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-center text-xs text-slate-400">
        No project costs recorded yet.
      </div>
    );
  }

  const segments = [
    {
      label: "Materials",
      amount: financials.materialCost,
      color: "bg-blue-500",
      textColor: "text-blue-700",
      badgeBg: "bg-blue-50",
    },
    {
      label: "Labour Wages",
      amount: financials.labourWageCost,
      color: "bg-purple-500",
      textColor: "text-purple-700",
      badgeBg: "bg-purple-50",
    },
    {
      label: "Transport",
      amount: financials.labourTransportation,
      color: "bg-amber-500",
      textColor: "text-amber-700",
      badgeBg: "bg-amber-50",
    },
    {
      label: "Food",
      amount: financials.labourFood,
      color: "bg-orange-500",
      textColor: "text-orange-700",
      badgeBg: "bg-orange-50",
    },
    {
      label: "Accommodation",
      amount: financials.labourAccommodation,
      color: "bg-indigo-500",
      textColor: "text-indigo-700",
      badgeBg: "bg-indigo-50",
    },
    {
      label: "Allocated Salary",
      amount: financials.allocatedSalaryCost,
      color: "bg-emerald-500",
      textColor: "text-emerald-700",
      badgeBg: "bg-emerald-50",
    },
    {
      label: "Other Expenses",
      amount: financials.otherProjectExpenses,
      color: "bg-slate-500",
      textColor: "text-slate-700",
      badgeBg: "bg-slate-100",
    },
  ].filter((s) => s.amount > 0);

  return (
    <div className="space-y-3">
      {/* Multi-segment Progress Bar */}
      <div className="h-3 w-full rounded-full bg-slate-100 flex overflow-hidden shadow-inner">
        {segments.map((seg) => {
          const pct = (seg.amount / total) * 100;
          return (
            <div
              key={seg.label}
              style={{ width: `${pct}%` }}
              className={`${seg.color} transition-all duration-300`}
              title={`${seg.label}: ${formatINR(seg.amount)} (${pct.toFixed(1)}%)`}
            />
          );
        })}
      </div>

      {/* Legend & Breakdown Chips */}
      <div className="flex flex-wrap gap-2 pt-1">
        {segments.map((seg) => {
          const pct = (seg.amount / total) * 100;
          return (
            <div
              key={seg.label}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium ${seg.badgeBg} ${seg.textColor} border border-slate-200/60`}
            >
              <span className={`h-2 w-2 rounded-full ${seg.color}`} />
              <span>{seg.label}:</span>
              <span className="font-semibold">{formatINR(seg.amount)}</span>
              <span className="text-[10px] opacity-75">({pct.toFixed(1)}%)</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
