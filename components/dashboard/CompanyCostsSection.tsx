"use client";

import React, { useState } from "react";
import { CompanyCostsFinancials } from "@/types/dashboard";
import { formatINR, formatDate } from "@/lib/formatters";
import {
  Building,
  Banknote,
  Receipt,
  Car,
  Utensils,
  Home,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface CompanyCostsSectionProps {
  companyCosts: CompanyCostsFinancials;
}

export function CompanyCostsSection({ companyCosts }: CompanyCostsSectionProps) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
      {/* Header & Segregation Note */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
            <Building className="h-5 w-5 text-emerald-400" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                Company Overheads &amp; Costs
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 border border-slate-200">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                <span>Segregated from Project Profit</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Unassigned staff salaries and general business operational expenses. These costs represent central overheads and are strictly not deducted from individual project profit calculations.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-slate-100 border border-slate-200 px-4 py-2.5 text-left sm:text-right">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
            Total Company Overheads
          </span>
          <span className="text-lg sm:text-xl font-bold text-slate-900">
            {formatINR(companyCosts.totalCompanyCosts)}
          </span>
        </div>
      </div>

      {/* Cost Cards Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1">
            <Banknote className="h-3.5 w-3.5 text-emerald-700" />
            <span>Staff Salaries</span>
          </div>
          <div className="text-base font-bold text-slate-900">
            {formatINR(companyCosts.companySalaries)}
          </div>
          <span className="text-[10px] text-slate-400">
            {companyCosts.salaryRecords.length} {companyCosts.salaryRecords.length === 1 ? "record" : "records"}
          </span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1">
            <Car className="h-3.5 w-3.5 text-amber-700" />
            <span>General Transport</span>
          </div>
          <div className="text-base font-bold text-slate-900">
            {formatINR(companyCosts.generalTransportation)}
          </div>
          <span className="text-[10px] text-slate-400">Company transport/fuel</span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1">
            <Utensils className="h-3.5 w-3.5 text-orange-700" />
            <span>General Food</span>
          </div>
          <div className="text-base font-bold text-slate-900">
            {formatINR(companyCosts.generalFood)}
          </div>
          <span className="text-[10px] text-slate-400">Office refreshments</span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1">
            <Home className="h-3.5 w-3.5 text-indigo-700" />
            <span>General Accommodation</span>
          </div>
          <div className="text-base font-bold text-slate-900">
            {formatINR(companyCosts.generalAccommodation)}
          </div>
          <span className="text-[10px] text-slate-400">General staff housing</span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1">
            <Receipt className="h-3.5 w-3.5 text-slate-700" />
            <span>Other General Expenses</span>
          </div>
          <div className="text-base font-bold text-slate-900">
            {formatINR(companyCosts.otherGeneralExpenses)}
          </div>
          <span className="text-[10px] text-slate-400">Admin, utilities, etc.</span>
        </div>
      </div>

      {/* Toggle Details Button */}
      {(companyCosts.salaryRecords.length > 0 || companyCosts.generalExpenseRecords.length > 0) && (
        <div>
          <button
            type="button"
            onClick={() => setShowDetails(!showDetails)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-brand-navy-900 transition-colors"
          >
            <span>{showDetails ? "Hide Itemized Records" : "View Itemized Overhead Records"}</span>
            {showDetails ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {showDetails && (
            <div className="mt-4 space-y-4 pt-4 border-t border-slate-200 animate-fade-in">
              {/* Salaries Sub-table */}
              {companyCosts.salaryRecords.length > 0 && (
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <div className="bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 border-b border-slate-200">
                    Unassigned Company Staff Salaries ({companyCosts.salaryRecords.length})
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-white text-slate-500 border-b border-slate-100">
                        <tr>
                          <th className="py-2 px-3 font-semibold">Employee</th>
                          <th className="py-2 px-3 font-semibold">Month</th>
                          <th className="py-2 px-3 font-semibold">Basic</th>
                          <th className="py-2 px-3 font-semibold">Bonus</th>
                          <th className="py-2 px-3 font-semibold">Advance</th>
                          <th className="py-2 px-3 font-semibold">Deductions</th>
                          <th className="py-2 px-3 font-semibold">Net Salary</th>
                          <th className="py-2 px-3 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {companyCosts.salaryRecords.map((s) => {
                          const net = (Number(s.basic_salary) || 0) + (Number(s.bonus) || 0) - (Number(s.advance) || 0) - (Number(s.other_deduction) || 0);
                          return (
                            <tr key={s.id} className="hover:bg-slate-50/50">
                              <td className="py-2 px-3 font-semibold text-slate-900">{s.employee_name}</td>
                              <td className="py-2 px-3 text-slate-600">{s.month}</td>
                              <td className="py-2 px-3 text-slate-600">{formatINR(s.basic_salary)}</td>
                              <td className="py-2 px-3 text-emerald-700">+{formatINR(s.bonus)}</td>
                              <td className="py-2 px-3 text-amber-700">-{formatINR(s.advance)}</td>
                              <td className="py-2 px-3 text-red-700">-{formatINR(s.other_deduction)}</td>
                              <td className="py-2 px-3 font-bold text-slate-900">{formatINR(net)}</td>
                              <td className="py-2 px-3">
                                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700">
                                  {s.payment_status}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* General Expenses Sub-table */}
              {companyCosts.generalExpenseRecords.length > 0 && (
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <div className="bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 border-b border-slate-200">
                    General Company Overhead Expenses ({companyCosts.generalExpenseRecords.length})
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-white text-slate-500 border-b border-slate-100">
                        <tr>
                          <th className="py-2 px-3 font-semibold">Date</th>
                          <th className="py-2 px-3 font-semibold">Type</th>
                          <th className="py-2 px-3 font-semibold">Description</th>
                          <th className="py-2 px-3 font-semibold">Amount</th>
                          <th className="py-2 px-3 font-semibold">Paid By</th>
                          <th className="py-2 px-3 font-semibold">Method</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {companyCosts.generalExpenseRecords.map((e) => (
                          <tr key={e.id} className="hover:bg-slate-50/50">
                            <td className="py-2 px-3 text-slate-600">{formatDate(e.date)}</td>
                            <td className="py-2 px-3 text-slate-600 font-medium">{e.expense_type}</td>
                            <td className="py-2 px-3 text-slate-900 font-semibold">{e.description}</td>
                            <td className="py-2 px-3 font-bold text-slate-900">{formatINR(e.amount)}</td>
                            <td className="py-2 px-3 text-slate-600">{e.paid_by || "—"}</td>
                            <td className="py-2 px-3 text-slate-500">{e.payment_method}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
