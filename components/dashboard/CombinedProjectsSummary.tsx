import React from "react";
import { CombinedProjectsFinancials } from "@/types/dashboard";
import { formatINR, formatPercentage } from "@/lib/formatters";
import {
  Layers,
  CheckCircle2,
  TrendingUp,
  FileText,
  CreditCard,
  Clock,
  Package,
  HardHat,
  Car,
  Utensils,
  Home,
  Receipt,
  Banknote,
} from "lucide-react";

interface CombinedProjectsSummaryProps {
  combined: CombinedProjectsFinancials;
}

export function CombinedProjectsSummary({ combined }: CombinedProjectsSummaryProps) {
  return (
    <div className="rounded-2xl border-2 border-brand-navy-900/10 bg-white p-6 sm:p-8 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-brand-navy-900 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Layers className="h-5 w-5 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                All Projects Combined
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Exact Mathematical Rollup</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Consolidated financial totals across all {combined.projectCount} company projects.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
              Combined Estimated Profit
            </span>
            <span className="text-lg sm:text-xl font-bold text-emerald-800">
              {formatINR(combined.combinedEstimatedProjectProfit)}
            </span>
          </div>
        </div>
      </div>

      {/* Primary Invoicing & Cash Realization Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Total Contract Value
          </span>
          <div className="text-base sm:text-lg font-bold text-slate-900">
            {formatINR(combined.totalContractValue)}
          </div>
        </div>

        <div className="rounded-xl bg-blue-50/50 border border-blue-200 p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 block mb-1">
            Total Invoiced
          </span>
          <div className="text-base sm:text-lg font-bold text-blue-950">
            {formatINR(combined.totalInvoiced)}
          </div>
        </div>

        <div className="rounded-xl bg-emerald-50/50 border border-emerald-200 p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block mb-1">
            Total Cash Received
          </span>
          <div className="text-base sm:text-lg font-bold text-emerald-900">
            {formatINR(combined.totalCashReceived)}
          </div>
        </div>

        <div className="rounded-xl bg-amber-50/50 border border-amber-200 p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block mb-1">
            Total Outstanding
          </span>
          <div className="text-base sm:text-lg font-bold text-amber-900">
            {formatINR(combined.totalOutstanding)}
          </div>
        </div>
      </div>

      {/* Itemized Cost Categories Grid */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
          Combined Cost Category Breakdown
        </h4>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
              <Package className="h-3.5 w-3.5 text-blue-600" />
              <span>Total Materials</span>
            </div>
            <div className="text-sm font-bold text-slate-900">
              {formatINR(combined.totalMaterialCost)}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
              <HardHat className="h-3.5 w-3.5 text-purple-600" />
              <span>Total Labour Wages</span>
            </div>
            <div className="text-sm font-bold text-slate-900">
              {formatINR(combined.totalLabourWageCost)}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              Advances: {formatINR(combined.totalLabourAdvancePaid)}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
              <Car className="h-3.5 w-3.5 text-amber-600" />
              <span>Total Transportation</span>
            </div>
            <div className="text-sm font-bold text-slate-900">
              {formatINR(combined.totalLabourTransportation)}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
              <Utensils className="h-3.5 w-3.5 text-orange-600" />
              <span>Total Food &amp; Refreshment</span>
            </div>
            <div className="text-sm font-bold text-slate-900">
              {formatINR(combined.totalLabourFood)}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
              <Home className="h-3.5 w-3.5 text-indigo-600" />
              <span>Total Accommodation</span>
            </div>
            <div className="text-sm font-bold text-slate-900">
              {formatINR(combined.totalLabourAccommodation)}
            </div>
          </div>

          {combined.totalAllocatedSalaryCost > 0 && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 shadow-2xs">
              <div className="flex items-center gap-1.5 text-xs text-emerald-700 mb-1">
                <Banknote className="h-3.5 w-3.5" />
                <span>Allocated Salaries</span>
              </div>
              <div className="text-sm font-bold text-emerald-950">
                {formatINR(combined.totalAllocatedSalaryCost)}
              </div>
            </div>
          )}

          <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
              <Receipt className="h-3.5 w-3.5 text-slate-600" />
              <span>Other Project Expenses</span>
            </div>
            <div className="text-sm font-bold text-slate-900">
              {formatINR(combined.totalOtherProjectExpenses)}
            </div>
          </div>

          <div className="rounded-lg border border-slate-300 bg-slate-100 p-3 shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1">
              <span>Combined Total Cost</span>
            </div>
            <div className="text-sm font-extrabold text-slate-950">
              {formatINR(combined.totalProjectCost)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
