"use client";

import React, { useState } from "react";
import { ProjectWithFinancials } from "@/types/dashboard";
import { formatINR, getProjectStatusBadge } from "@/lib/formatters";
import { ArrowUpDown, Table as TableIcon } from "lucide-react";

interface ProjectComparisonTableProps {
  projects: ProjectWithFinancials[];
  onSelectProject?: (projectId: string) => void;
}

type SortField =
  | "name"
  | "customer"
  | "status"
  | "contractAmount"
  | "invoiced"
  | "cashReceived"
  | "outstanding"
  | "materialCost"
  | "labourWageCost"
  | "labourTransportation"
  | "labourFood"
  | "labourAccommodation"
  | "otherProjectExpenses"
  | "totalProjectCost"
  | "estimatedProjectProfit";

export function ProjectComparisonTable({
  projects,
  onSelectProject,
}: ProjectComparisonTableProps) {
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const sortedProjects = [...projects].sort((a, b) => {
    let valA: any = 0;
    let valB: any = 0;

    switch (sortField) {
      case "name":
        valA = a.name.toLowerCase();
        valB = b.name.toLowerCase();
        break;
      case "customer":
        valA = (a.customer?.company_name || a.customer?.name || "").toLowerCase();
        valB = (b.customer?.company_name || b.customer?.name || "").toLowerCase();
        break;
      case "status":
        valA = a.status;
        valB = b.status;
        break;
      default:
        valA = a.financials[sortField] || 0;
        valB = b.financials[sortField] || 0;
        break;
    }

    if (valA < valB) return sortAsc ? -1 : 1;
    if (valA > valB) return sortAsc ? 1 : -1;
    return 0;
  });

  if (projects.length === 0) {
    return null;
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TableIcon className="h-4 w-4 text-brand-navy-900" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Project Comparison Matrix
          </h3>
        </div>
        <span className="text-[11px] text-slate-500">
          Click any column header to sort
        </span>
      </div>

      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        <table className="w-full text-left text-xs whitespace-nowrap">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold select-none">
            <tr>
              <th
                onClick={() => handleSort("name")}
                className="py-2.5 px-3 cursor-pointer hover:bg-slate-100"
              >
                <div className="flex items-center gap-1">
                  <span>Project</span>
                  <ArrowUpDown className="h-3 w-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort("customer")}
                className="py-2.5 px-3 cursor-pointer hover:bg-slate-100"
              >
                <div className="flex items-center gap-1">
                  <span>Customer</span>
                  <ArrowUpDown className="h-3 w-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort("status")}
                className="py-2.5 px-3 cursor-pointer hover:bg-slate-100"
              >
                <div className="flex items-center gap-1">
                  <span>Status</span>
                  <ArrowUpDown className="h-3 w-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort("contractAmount")}
                className="py-2.5 px-3 cursor-pointer hover:bg-slate-100 text-right"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Contract</span>
                  <ArrowUpDown className="h-3 w-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort("invoiced")}
                className="py-2.5 px-3 cursor-pointer hover:bg-slate-100 text-right text-blue-700"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Invoiced</span>
                  <ArrowUpDown className="h-3 w-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort("cashReceived")}
                className="py-2.5 px-3 cursor-pointer hover:bg-slate-100 text-right text-emerald-700"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Received</span>
                  <ArrowUpDown className="h-3 w-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort("outstanding")}
                className="py-2.5 px-3 cursor-pointer hover:bg-slate-100 text-right text-amber-700"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Outstanding</span>
                  <ArrowUpDown className="h-3 w-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort("materialCost")}
                className="py-2.5 px-3 cursor-pointer hover:bg-slate-100 text-right"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Materials</span>
                  <ArrowUpDown className="h-3 w-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort("labourWageCost")}
                className="py-2.5 px-3 cursor-pointer hover:bg-slate-100 text-right"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Labour Wages</span>
                  <ArrowUpDown className="h-3 w-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort("labourTransportation")}
                className="py-2.5 px-3 cursor-pointer hover:bg-slate-100 text-right"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Transport</span>
                  <ArrowUpDown className="h-3 w-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort("labourFood")}
                className="py-2.5 px-3 cursor-pointer hover:bg-slate-100 text-right"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Food</span>
                  <ArrowUpDown className="h-3 w-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort("labourAccommodation")}
                className="py-2.5 px-3 cursor-pointer hover:bg-slate-100 text-right"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Accommodation</span>
                  <ArrowUpDown className="h-3 w-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort("otherProjectExpenses")}
                className="py-2.5 px-3 cursor-pointer hover:bg-slate-100 text-right"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Other Exp</span>
                  <ArrowUpDown className="h-3 w-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort("totalProjectCost")}
                className="py-2.5 px-3 cursor-pointer hover:bg-slate-100 text-right font-bold"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Total Cost</span>
                  <ArrowUpDown className="h-3 w-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort("estimatedProjectProfit")}
                className="py-2.5 px-3 cursor-pointer hover:bg-slate-100 text-right font-bold text-emerald-800"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Estimated Profit</span>
                  <ArrowUpDown className="h-3 w-3 text-slate-400" />
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sortedProjects.map((p) => {
              const statusBadge = getProjectStatusBadge(p.status);
              const cust = p.customer?.company_name || p.customer?.name || "—";
              return (
                <tr
                  key={p.id}
                  onClick={() => onSelectProject && onSelectProject(p.id)}
                  className="hover:bg-slate-50/80 cursor-pointer"
                >
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{p.name}</td>
                  <td className="py-2.5 px-3 text-slate-600">{cust}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusBadge.className}`}
                    >
                      <span className={`h-1 w-1 rounded-full ${statusBadge.dotColor}`} />
                      {statusBadge.label}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-medium text-slate-900">
                    {formatINR(p.financials.contractAmount)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-blue-700">
                    {formatINR(p.financials.invoiced)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-emerald-700 font-medium">
                    {formatINR(p.financials.cashReceived)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-amber-700">
                    {formatINR(p.financials.outstanding)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-700">
                    {formatINR(p.financials.materialCost)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-700">
                    {formatINR(p.financials.labourWageCost)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-700">
                    {formatINR(p.financials.labourTransportation)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-700">
                    {formatINR(p.financials.labourFood)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-700">
                    {formatINR(p.financials.labourAccommodation)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-700">
                    {formatINR(p.financials.otherProjectExpenses)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                    {formatINR(p.financials.totalProjectCost)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-emerald-700 bg-emerald-50/40">
                    {formatINR(p.financials.estimatedProjectProfit)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
