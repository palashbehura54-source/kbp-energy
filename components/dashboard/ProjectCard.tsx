"use client";

import React, { useState } from "react";
import { ProjectWithFinancials } from "@/types/dashboard";
import { formatINR, formatDate, getProjectStatusBadge, formatPercentage } from "@/lib/formatters";
import { ProjectCostBar } from "./ProjectCostBar";
import {
  ChevronDown,
  ChevronUp,
  Building2,
  Calendar,
  DollarSign,
  TrendingUp,
  FileText,
  CreditCard,
  Package,
  HardHat,
  Receipt,
  Car,
  Utensils,
  Home,
  CheckCircle2,
  AlertCircle,
  Banknote,
  ShieldCheck,
} from "lucide-react";

interface ProjectCardProps {
  project: ProjectWithFinancials;
  defaultExpanded?: boolean;
}

export function ProjectCard({ project, defaultExpanded = false }: ProjectCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [activeTab, setActiveTab] = useState<
    "overview" | "invoices" | "materials" | "labour" | "support" | "salaries" | "expenses"
  >("overview");

  const f = project.financials;
  const statusBadge = getProjectStatusBadge(project.status);
  const customerName = project.customer?.company_name || project.customer?.name || "Independent Client";

  // Filter support costs for this project
  const supportExpenses = project.expenses.filter(
    (e) =>
      e.expense_type === "LABOUR_TRANSPORTATION" ||
      e.expense_type === "LABOUR_FOOD" ||
      e.expense_type === "LABOUR_ACCOMMODATION"
  );

  const otherExpenses = project.expenses.filter((e) => e.expense_type === "OTHER");

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden transition-all hover:border-slate-300">
      {/* Clickable Card Header */}
      <div
        onClick={() => setExpanded(!expanded)}
        className="p-5 sm:p-6 cursor-pointer hover:bg-slate-50/70 transition-colors border-b border-transparent data-[expanded=true]:border-slate-200"
        data-expanded={expanded}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Project Title & Metadata */}
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-lg bg-brand-navy-900 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
              <Building2 className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h3 className="text-lg font-bold text-slate-900">{project.name}</h3>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusBadge.className}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${statusBadge.dotColor}`} />
                  {statusBadge.label}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                <span className="flex items-center gap-1 font-medium text-slate-700">
                  Customer: {customerName}
                </span>
                {(project.start_date || project.end_date) && (
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    {formatDate(project.start_date)} → {formatDate(project.end_date)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Key Financial Snapshot */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
            <div className="flex flex-col text-left lg:text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Contract Value
              </span>
              <span className="text-base sm:text-lg font-bold text-slate-900">
                {formatINR(f.contractAmount)}
              </span>
            </div>

            <div className="flex flex-col text-left lg:text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Total Cost
              </span>
              <span className="text-base sm:text-lg font-bold text-slate-800">
                {formatINR(f.totalProjectCost)}
              </span>
            </div>

            <div className="flex flex-col text-left lg:text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Estimated Profit
              </span>
              <span className="text-base sm:text-lg font-bold text-emerald-700">
                {formatINR(f.estimatedProjectProfit)}
              </span>
            </div>

            <div className="flex items-center pl-2 text-slate-400">
              {expanded ? (
                <ChevronUp className="h-5 w-5" />
              ) : (
                <ChevronDown className="h-5 w-5" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Detailed Workspace */}
      {expanded && (
        <div className="p-5 sm:p-6 bg-slate-50/50 space-y-6 animate-fade-in">
          {/* Navigation Sub-Tabs */}
          <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-3">
            {[
              { id: "overview", label: "Overview & Cost Summary", count: null },
              { id: "invoices", label: "Invoices & Payments", count: project.invoices.length },
              { id: "materials", label: "Materials", count: project.materials.length },
              { id: "labour", label: "Labour Wages", count: project.labourRecords.length },
              { id: "support", label: "Labour Support", count: supportExpenses.length },
              { id: "salaries", label: "Allocated Salaries", count: project.salaries.length },
              { id: "expenses", label: "Other Expenses", count: otherExpenses.length },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-brand-navy-900 text-white shadow-xs"
                    : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200"
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span
                    className={`ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] ${
                      activeTab === tab.id ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* TAB 1: OVERVIEW & COST SUMMARY */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Financial Breakdown Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                <div className="rounded-lg bg-white border border-slate-200 p-4 shadow-2xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 block mb-1">
                    Invoiced
                  </span>
                  <div className="text-lg font-bold text-slate-900">{formatINR(f.invoiced)}</div>
                  <span className="text-[11px] text-slate-500">
                    {project.invoices.length} {project.invoices.length === 1 ? "invoice" : "invoices"}
                  </span>
                </div>

                <div className="rounded-lg bg-white border border-slate-200 p-4 shadow-2xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block mb-1">
                    Cash Received
                  </span>
                  <div className="text-lg font-bold text-emerald-700">{formatINR(f.cashReceived)}</div>
                  <span className="text-[11px] text-slate-500">
                    {project.payments.length} {project.payments.length === 1 ? "receipt" : "receipts"}
                  </span>
                </div>

                <div className="rounded-lg bg-white border border-slate-200 p-4 shadow-2xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block mb-1">
                    Outstanding
                  </span>
                  <div className="text-lg font-bold text-amber-700">{formatINR(f.outstanding)}</div>
                  <span className="text-[11px] text-slate-500">Invoiced − Received</span>
                </div>

                <div className="rounded-lg bg-white border border-slate-200 p-4 shadow-2xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block mb-1">
                    Estimated Profit
                  </span>
                  <div className="text-lg font-bold text-emerald-800">{formatINR(f.estimatedProjectProfit)}</div>
                  <span className="text-[11px] text-emerald-600 font-medium">
                    {formatPercentage(f.profitMarginPercentage)} margin
                  </span>
                </div>
              </div>

              {/* Visual Cost Distribution */}
              <div className="rounded-xl bg-white border border-slate-200 p-5 shadow-2xs">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
                  Project Cost Distribution
                </h4>
                <ProjectCostBar financials={f} />
              </div>

              {/* Itemized Cost Breakdown Table */}
              <div className="rounded-xl bg-white border border-slate-200 p-5 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Project Cost Summary
                  </h4>
                  <span className="text-xs font-semibold text-slate-900">
                    Total: {formatINR(f.totalProjectCost)}
                  </span>
                </div>

                <div className="divide-y divide-slate-100 text-xs">
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Materials Cost</span>
                    <span className="font-semibold text-slate-900">{formatINR(f.materialCost)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Labour Wages (Days × Rate)</span>
                    <span className="font-semibold text-slate-900">{formatINR(f.labourWageCost)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Labour Transportation</span>
                    <span className="font-semibold text-slate-900">{formatINR(f.labourTransportation)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Labour Food &amp; Refreshment</span>
                    <span className="font-semibold text-slate-900">{formatINR(f.labourFood)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Labour Accommodation / House</span>
                    <span className="font-semibold text-slate-900">{formatINR(f.labourAccommodation)}</span>
                  </div>
                  {f.allocatedSalaryCost > 0 && (
                    <div className="flex justify-between py-2 bg-emerald-50/40 px-2 rounded">
                      <span className="text-emerald-900">Allocated Project Staff Salary</span>
                      <span className="font-semibold text-emerald-900">{formatINR(f.allocatedSalaryCost)}</span>
                    </div>
                  )}
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Other Project Expenses</span>
                    <span className="font-semibold text-slate-900">{formatINR(f.otherProjectExpenses)}</span>
                  </div>
                  <div className="flex justify-between py-2.5 font-bold text-sm bg-slate-50 px-2 rounded-md border-t border-slate-200">
                    <span className="text-slate-900">Total Project Cost</span>
                    <span className="text-slate-900">{formatINR(f.totalProjectCost)}</span>
                  </div>
                  <div className="flex justify-between py-3 font-bold text-sm bg-emerald-50 px-2 rounded-md border border-emerald-200 text-emerald-900 mt-2">
                    <span>Estimated Project Profit (Contract − Cost)</span>
                    <span className="text-base">{formatINR(f.estimatedProjectProfit)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: INVOICES & PAYMENTS */}
          {activeTab === "invoices" && (
            <div className="space-y-6">
              {/* Invoices List */}
              <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-blue-700" />
                  <span>Invoices ({project.invoices.length})</span>
                </h4>
                {project.invoices.length === 0 ? (
                  <p className="text-xs text-slate-400 py-3 text-center">No invoices created for this project yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                          <th className="py-2.5 px-3 font-semibold">Invoice #</th>
                          <th className="py-2.5 px-3 font-semibold">Date</th>
                          <th className="py-2.5 px-3 font-semibold">Subtotal</th>
                          <th className="py-2.5 px-3 font-semibold">GST</th>
                          <th className="py-2.5 px-3 font-semibold">Total Amount</th>
                          <th className="py-2.5 px-3 font-semibold">Due Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {project.invoices.map((inv) => (
                          <tr key={inv.id} className="hover:bg-slate-50/70">
                            <td className="py-2.5 px-3 font-semibold text-slate-900">{inv.invoice_number}</td>
                            <td className="py-2.5 px-3 text-slate-600">{formatDate(inv.date)}</td>
                            <td className="py-2.5 px-3 text-slate-600">{formatINR(inv.subtotal)}</td>
                            <td className="py-2.5 px-3 text-slate-600">{formatINR(inv.gst_amount)}</td>
                            <td className="py-2.5 px-3 font-bold text-slate-900">{formatINR(inv.total_amount)}</td>
                            <td className="py-2.5 px-3 text-slate-500">{formatDate(inv.due_date)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Payments List */}
              <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-1.5">
                  <CreditCard className="h-4 w-4 text-emerald-700" />
                  <span>Payments Received ({project.payments.length})</span>
                </h4>
                {project.payments.length === 0 ? (
                  <p className="text-xs text-slate-400 py-3 text-center">No payment receipts recorded for this project yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                          <th className="py-2.5 px-3 font-semibold">Date</th>
                          <th className="py-2.5 px-3 font-semibold">Amount</th>
                          <th className="py-2.5 px-3 font-semibold">Method</th>
                          <th className="py-2.5 px-3 font-semibold">Reference #</th>
                          <th className="py-2.5 px-3 font-semibold">Notes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {project.payments.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-50/70">
                            <td className="py-2.5 px-3 text-slate-600">{formatDate(p.date)}</td>
                            <td className="py-2.5 px-3 font-bold text-emerald-700">{formatINR(p.amount)}</td>
                            <td className="py-2.5 px-3 text-slate-700">{p.payment_method}</td>
                            <td className="py-2.5 px-3 text-slate-500">{p.reference_number || "—"}</td>
                            <td className="py-2.5 px-3 text-slate-500">{p.notes || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: MATERIALS */}
          {activeTab === "materials" && (
            <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Package className="h-4 w-4 text-blue-700" />
                  <span>Materials ({project.materials.length})</span>
                </h4>
                <span className="text-xs font-bold text-slate-900">Total: {formatINR(f.materialCost)}</span>
              </div>

              {project.materials.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">No material records logged for this project yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <tr>
                        <th className="py-2.5 px-3 font-semibold">Date</th>
                        <th className="py-2.5 px-3 font-semibold">Item Name</th>
                        <th className="py-2.5 px-3 font-semibold">Category</th>
                        <th className="py-2.5 px-3 font-semibold">Qty</th>
                        <th className="py-2.5 px-3 font-semibold">Unit Rate</th>
                        <th className="py-2.5 px-3 font-semibold">Total Cost</th>
                        <th className="py-2.5 px-3 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {project.materials.map((m) => {
                        const totalItem = (Number(m.quantity) || 0) * (Number(m.rate) || 0);
                        return (
                          <tr key={m.id} className="hover:bg-slate-50/70">
                            <td className="py-2.5 px-3 text-slate-600">{formatDate(m.date)}</td>
                            <td className="py-2.5 px-3 font-semibold text-slate-900">{m.name}</td>
                            <td className="py-2.5 px-3 text-slate-500">{(m.category as any)?.name || "General"}</td>
                            <td className="py-2.5 px-3 text-slate-700 font-medium">{m.quantity} {m.unit}</td>
                            <td className="py-2.5 px-3 text-slate-700">{formatINR(m.rate)}</td>
                            <td className="py-2.5 px-3 font-bold text-slate-900">{formatINR(totalItem)}</td>
                            <td className="py-2.5 px-3">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                                  m.payment_status === "PAID"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-amber-50 text-amber-700"
                                }`}
                              >
                                {m.payment_status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: LABOUR WAGES */}
          {activeTab === "labour" && (
            <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <HardHat className="h-4 w-4 text-purple-700" />
                    <span>Labour Wages ({project.labourRecords.length})</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Gross Cost = Days × Daily Rate. Advance reduces worker balance due, not gross project cost.
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-xs font-bold text-slate-900 block">
                    Gross Labour Cost: {formatINR(f.labourWageCost)}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Advances: {formatINR(f.labourAdvancePaid)} • Balance Due: {formatINR(f.labourBalanceDue)}
                  </span>
                </div>
              </div>

              {project.labourRecords.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">No labour wage records recorded for this project yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <tr>
                        <th className="py-2.5 px-3 font-semibold">Date</th>
                        <th className="py-2.5 px-3 font-semibold">Worker</th>
                        <th className="py-2.5 px-3 font-semibold">Days</th>
                        <th className="py-2.5 px-3 font-semibold">Daily Rate</th>
                        <th className="py-2.5 px-3 font-semibold">Gross Wage Cost</th>
                        <th className="py-2.5 px-3 font-semibold">Advance Paid</th>
                        <th className="py-2.5 px-3 font-semibold">Worker Balance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {project.labourRecords.map((l) => {
                        const gross = (Number(l.days) || 0) * (Number(l.daily_rate) || 0);
                        const adv = Number(l.advance_paid) || 0;
                        const bal = gross - adv;
                        return (
                          <tr key={l.id} className="hover:bg-slate-50/70">
                            <td className="py-2.5 px-3 text-slate-600">{formatDate(l.date)}</td>
                            <td className="py-2.5 px-3 font-semibold text-slate-900">
                              {(l.worker as any)?.name || "Worker"}
                            </td>
                            <td className="py-2.5 px-3 text-slate-700 font-medium">{l.days}</td>
                            <td className="py-2.5 px-3 text-slate-700">{formatINR(l.daily_rate)}</td>
                            <td className="py-2.5 px-3 font-bold text-slate-900">{formatINR(gross)}</td>
                            <td className="py-2.5 px-3 text-amber-700">{formatINR(adv)}</td>
                            <td className="py-2.5 px-3 font-semibold text-purple-700">{formatINR(bal)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: LABOUR SUPPORT COSTS */}
          {activeTab === "support" && (
            <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <Car className="h-4 w-4 text-amber-700" />
                    <span>Project Labour Support ({supportExpenses.length})</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Explicitly classified project costs for Transportation, Food &amp; Accommodation.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-2 py-1 bg-amber-50 text-amber-800 rounded font-semibold">
                    Transport: {formatINR(f.labourTransportation)}
                  </span>
                  <span className="px-2 py-1 bg-orange-50 text-orange-800 rounded font-semibold">
                    Food: {formatINR(f.labourFood)}
                  </span>
                  <span className="px-2 py-1 bg-indigo-50 text-indigo-800 rounded font-semibold">
                    Accommodation: {formatINR(f.labourAccommodation)}
                  </span>
                </div>
              </div>

              {supportExpenses.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">No labour support costs recorded for this project yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <tr>
                        <th className="py-2.5 px-3 font-semibold">Date</th>
                        <th className="py-2.5 px-3 font-semibold">Type</th>
                        <th className="py-2.5 px-3 font-semibold">Description</th>
                        <th className="py-2.5 px-3 font-semibold">Amount</th>
                        <th className="py-2.5 px-3 font-semibold">Paid By</th>
                        <th className="py-2.5 px-3 font-semibold">Method</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {supportExpenses.map((exp) => (
                        <tr key={exp.id} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-3 text-slate-600">{formatDate(exp.date)}</td>
                          <td className="py-2.5 px-3 font-semibold">
                            {exp.expense_type === "LABOUR_TRANSPORTATION" && (
                              <span className="text-amber-700">Transportation</span>
                            )}
                            {exp.expense_type === "LABOUR_FOOD" && (
                              <span className="text-orange-700">Food &amp; Refreshment</span>
                            )}
                            {exp.expense_type === "LABOUR_ACCOMMODATION" && (
                              <span className="text-indigo-700">Accommodation / House</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-slate-900">{exp.description}</td>
                          <td className="py-2.5 px-3 font-bold text-slate-900">{formatINR(exp.amount)}</td>
                          <td className="py-2.5 px-3 text-slate-600">{exp.paid_by || "—"}</td>
                          <td className="py-2.5 px-3 text-slate-500">{exp.payment_method}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 6: ALLOCATED SALARIES */}
          {activeTab === "salaries" && (
            <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <Banknote className="h-4 w-4 text-emerald-700" />
                    <span>Allocated Staff Salaries ({project.salaries.length})</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Staff salaries explicitly assigned to this project. Unassigned salaries remain in Company Costs.
                  </p>
                </div>
                <span className="text-xs font-bold text-emerald-800">
                  Total: {formatINR(f.allocatedSalaryCost)}
                </span>
              </div>

              {project.salaries.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">No employee salaries allocated to this specific project.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <tr>
                        <th className="py-2.5 px-3 font-semibold">Employee</th>
                        <th className="py-2.5 px-3 font-semibold">Month</th>
                        <th className="py-2.5 px-3 font-semibold">Basic</th>
                        <th className="py-2.5 px-3 font-semibold">Bonus</th>
                        <th className="py-2.5 px-3 font-semibold">Advance</th>
                        <th className="py-2.5 px-3 font-semibold">Deduction</th>
                        <th className="py-2.5 px-3 font-semibold">Net Salary Cost</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {project.salaries.map((s) => {
                        const net = (Number(s.basic_salary) || 0) + (Number(s.bonus) || 0) - (Number(s.advance) || 0) - (Number(s.other_deduction) || 0);
                        return (
                          <tr key={s.id} className="hover:bg-slate-50/70">
                            <td className="py-2.5 px-3 font-semibold text-slate-900">{s.employee_name}</td>
                            <td className="py-2.5 px-3 text-slate-600">{s.month}</td>
                            <td className="py-2.5 px-3 text-slate-600">{formatINR(s.basic_salary)}</td>
                            <td className="py-2.5 px-3 text-emerald-700">+{formatINR(s.bonus)}</td>
                            <td className="py-2.5 px-3 text-amber-700">-{formatINR(s.advance)}</td>
                            <td className="py-2.5 px-3 text-red-700">-{formatINR(s.other_deduction)}</td>
                            <td className="py-2.5 px-3 font-bold text-slate-900">{formatINR(net)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 7: OTHER PROJECT EXPENSES */}
          {activeTab === "expenses" && (
            <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <Receipt className="h-4 w-4 text-slate-700" />
                    <span>Other Project Expenses ({otherExpenses.length})</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Project-direct expenses not categorized as Labour Support.
                  </p>
                </div>
                <span className="text-xs font-bold text-slate-900">
                  Total: {formatINR(f.otherProjectExpenses)}
                </span>
              </div>

              {otherExpenses.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">No other project expenses recorded for this project yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <tr>
                        <th className="py-2.5 px-3 font-semibold">Date</th>
                        <th className="py-2.5 px-3 font-semibold">Category</th>
                        <th className="py-2.5 px-3 font-semibold">Description</th>
                        <th className="py-2.5 px-3 font-semibold">Amount</th>
                        <th className="py-2.5 px-3 font-semibold">Paid By</th>
                        <th className="py-2.5 px-3 font-semibold">Method</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {otherExpenses.map((exp) => (
                        <tr key={exp.id} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-3 text-slate-600">{formatDate(exp.date)}</td>
                          <td className="py-2.5 px-3 text-slate-500">{(exp.category as any)?.name || "General"}</td>
                          <td className="py-2.5 px-3 font-medium text-slate-900">{exp.description}</td>
                          <td className="py-2.5 px-3 font-bold text-slate-900">{formatINR(exp.amount)}</td>
                          <td className="py-2.5 px-3 text-slate-600">{exp.paid_by || "—"}</td>
                          <td className="py-2.5 px-3 text-slate-500">{exp.payment_method}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
