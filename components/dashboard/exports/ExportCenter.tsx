"use client";

import React, { useState } from "react";
import {
  Project,
  Customer,
  Worker,
  Invoice,
  Payment,
  Material,
  LabourRecord,
  AttendanceRecord,
  SalaryRecord,
  ExpenseRecord,
} from "@/types/dashboard";
import { formatINR } from "@/lib/formatters";
import {
  FileSpreadsheet,
  Download,
  Building2,
  Users,
  HardHat,
  CalendarCheck,
  Package,
  Receipt,
  Landmark,
  FileText,
  CreditCard,
  Filter,
  CheckCircle2,
  Calendar,
  Layers,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface ExportCenterProps {
  projects: Project[];
  customers: Customer[];
  workers: Worker[];
  invoices: Invoice[];
  payments: Payment[];
  materials: Material[];
  labourRecords: LabourRecord[];
  attendanceRecords: AttendanceRecord[];
  salaries: SalaryRecord[];
  expenses: ExpenseRecord[];
}

export function ExportCenter({
  projects,
  customers,
  workers,
  invoices,
  payments,
  materials,
  labourRecords,
  attendanceRecords,
  salaries,
  expenses,
}: ExportCenterProps) {
  // Selected project for Project-Specific Export
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    projects[0]?.id || ""
  );

  // Filter states for individual modules
  const [invoiceFilters, setInvoiceFilters] = useState({
    projectId: "",
    customerId: "",
    status: "",
    startDate: "",
    endDate: "",
  });

  const [paymentFilters, setPaymentFilters] = useState({
    projectId: "",
    customerId: "",
    startDate: "",
    endDate: "",
  });

  const [attendanceFilters, setAttendanceFilters] = useState({
    projectId: "",
    workerId: "",
    startDate: "",
    endDate: "",
  });

  const [materialFilters, setMaterialFilters] = useState({
    projectId: "",
    startDate: "",
    endDate: "",
  });

  const [labourFilters, setLabourFilters] = useState({
    projectId: "",
    workerId: "",
    startDate: "",
    endDate: "",
  });

  const [expenseFilters, setExpenseFilters] = useState({
    projectId: "",
    expenseType: "",
    startDate: "",
    endDate: "",
  });

  const [salaryFilters, setSalaryFilters] = useState({
    projectId: "",
    month: "",
  });

  const [projectFilters, setProjectFilters] = useState({
    customerId: "",
    status: "",
  });

  // Filter drawer toggle states
  const [expandedFilters, setExpandedFilters] = useState<Record<string, boolean>>({
    invoices: true,
    expenses: true,
    attendance: false,
    payments: false,
    materials: false,
    labour: false,
    salaries: false,
    projects: false,
  });

  const toggleFilter = (moduleKey: string) => {
    setExpandedFilters((prev) => ({
      ...prev,
      [moduleKey]: !prev[moduleKey],
    }));
  };

  const selectedProjectObj = projects.find((p) => p.id === selectedProjectId);

  // Helper to construct query string and trigger download
  const downloadModule = (type: string, filterObj?: Record<string, string>) => {
    const params = new URLSearchParams();
    params.set("type", type);

    if (filterObj) {
      Object.entries(filterObj).forEach(([key, val]) => {
        if (val && val.trim() !== "") {
          params.set(key, val.trim());
        }
      });
    }

    const url = `/api/export/module?${params.toString()}`;
    const link = document.createElement("a");
    link.href = url;
    link.download = "";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* ========================================================================= */}
      {/* 1. TOP HERO: FULL 16-SHEET BUSINESS WORKBOOK */}
      {/* ========================================================================= */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-navy-900 via-slate-900 to-slate-800 p-6 sm:p-8 text-white shadow-xl border border-slate-700/50">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold tracking-wide uppercase">
              <Layers className="h-3.5 w-3.5" />
              <span>Complete Master Dataset</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Full Business Excel Export
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Downloads the complete <strong>16-worksheet</strong> unified enterprise workbook (
              <code className="text-emerald-300 text-xs bg-slate-800/80 px-1.5 py-0.5 rounded">
                KBP_Energy_Business_Export_YYYY-MM-DD.xlsx
              </code>
              ). Contains all database raw records, calculated financial models, 7-component cost allocations, overhead segregation, and automated reconciliation audit.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <a
              href="/api/export/excel"
              download
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <Download className="h-4 w-4 stroke-[2.5]" />
              <span>Download Full Business Excel</span>
            </a>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. PROJECT-SPECIFIC WORKBOOK EXPORT */}
      {/* ========================================================================= */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Project-Specific Export
              </h3>
              <p className="text-xs text-slate-500">
                Generate an isolated multi-sheet workbook (Summary, Materials, Labour, Expenses, Salaries, Invoices, Payments, Attendance) for any single project.
              </p>
            </div>
          </div>

          {/* Project Selector & Export Button */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative min-w-[240px]">
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="w-full h-10 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() =>
                downloadModule("project_detail", { projectId: selectedProjectId })
              }
              className="inline-flex items-center justify-center gap-2 px-4 py-2 h-10 rounded-lg bg-brand-navy-900 hover:bg-slate-800 text-white font-semibold text-xs transition-all shadow-2xs whitespace-nowrap cursor-pointer"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
              <span>Export Project Details (.xlsx)</span>
            </button>
          </div>
        </div>

        {/* Selected Project Quick Summary Preview */}
        {selectedProjectObj && (
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 rounded-lg p-3.5 border border-slate-100">
            <div>
              <span className="text-[11px] font-medium text-slate-400">Selected Project</span>
              <p className="text-xs font-bold text-slate-800 truncate">
                {selectedProjectObj.name}
              </p>
            </div>
            <div>
              <span className="text-[11px] font-medium text-slate-400">Status</span>
              <p className="text-xs font-bold text-emerald-700 uppercase">
                {selectedProjectObj.status}
              </p>
            </div>
            <div>
              <span className="text-[11px] font-medium text-slate-400">Contract Value</span>
              <p className="text-xs font-bold text-slate-900">
                {formatINR(selectedProjectObj.contract_amount || 0)}
              </p>
            </div>
            <div>
              <span className="text-[11px] font-medium text-slate-400">Worksheets Generated</span>
              <p className="text-xs font-bold text-slate-700">8 Dedicated Sheets</p>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 3. INDIVIDUAL MODULE EXPORTS WITH FILTERS */}
      {/* ========================================================================= */}
      <div>
        <div className="mb-4">
          <h3 className="text-lg font-bold text-slate-900">
            Individual Module Exports
          </h3>
          <p className="text-xs text-slate-500">
            Download individual datasets with full raw database fields and computed metrics. Filter by project, customer, status, or date range.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* ------------------------------------------------------------------- */}
          {/* CARD 1: INVOICES */}
          {/* ------------------------------------------------------------------- */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Invoices</h4>
                    <p className="text-[11px] text-slate-500">
                      {invoices.length} invoices recorded
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFilter("invoices")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  <Filter className="h-3 w-3" />
                  <span>Filters</span>
                  {expandedFilters.invoices ? (
                    <ChevronUp className="h-3 w-3" />
                  ) : (
                    <ChevronDown className="h-3 w-3" />
                  )}
                </button>
              </div>

              <p className="text-xs text-slate-600">
                Exports invoice master data + linked payments, paid amounts, remaining balance dues, and real-time status (PAID, PARTIAL, UNPAID).
              </p>

              {/* Collapsible Filter Section */}
              {expandedFilters.invoices && (
                <div className="space-y-2.5 bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">
                        Project
                      </label>
                      <select
                        value={invoiceFilters.projectId}
                        onChange={(e) =>
                          setInvoiceFilters({ ...invoiceFilters, projectId: e.target.value })
                        }
                        className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                      >
                        <option value="">All Projects</option>
                        {projects.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">
                        Customer
                      </label>
                      <select
                        value={invoiceFilters.customerId}
                        onChange={(e) =>
                          setInvoiceFilters({ ...invoiceFilters, customerId: e.target.value })
                        }
                        className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                      >
                        <option value="">All Customers</option>
                        {customers.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">
                        Status
                      </label>
                      <select
                        value={invoiceFilters.status}
                        onChange={(e) =>
                          setInvoiceFilters({ ...invoiceFilters, status: e.target.value })
                        }
                        className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                      >
                        <option value="">All Statuses</option>
                        <option value="PAID">PAID</option>
                        <option value="PARTIAL">PARTIAL</option>
                        <option value="UNPAID">UNPAID</option>
                        <option value="OVERDUE">OVERDUE</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">
                        From Date
                      </label>
                      <input
                        type="date"
                        value={invoiceFilters.startDate}
                        onChange={(e) =>
                          setInvoiceFilters({ ...invoiceFilters, startDate: e.target.value })
                        }
                        className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-slate-400">
                KBP_Invoices_YYYY-MM-DD.xlsx
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadModule("invoices")}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Export All
                </button>
                <button
                  type="button"
                  onClick={() => downloadModule("invoices", invoiceFilters)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export Excel</span>
                </button>
              </div>
            </div>
          </div>

          {/* ------------------------------------------------------------------- */}
          {/* CARD 2: PAYMENTS */}
          {/* ------------------------------------------------------------------- */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100">
                    <CreditCard className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Payments</h4>
                    <p className="text-[11px] text-slate-500">
                      {payments.length} payment records
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFilter("payments")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  <Filter className="h-3 w-3" />
                  <span>Filters</span>
                  {expandedFilters.payments ? (
                    <ChevronUp className="h-3 w-3" />
                  ) : (
                    <ChevronDown className="h-3 w-3" />
                  )}
                </button>
              </div>

              <p className="text-xs text-slate-600">
                Exports all client collections, payment vouchers, transaction references/UTRs, and mapped invoice numbers.
              </p>

              {/* Collapsible Filter Section */}
              {expandedFilters.payments && (
                <div className="space-y-2.5 bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">
                        Project
                      </label>
                      <select
                        value={paymentFilters.projectId}
                        onChange={(e) =>
                          setPaymentFilters({ ...paymentFilters, projectId: e.target.value })
                        }
                        className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                      >
                        <option value="">All Projects</option>
                        {projects.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">
                        Customer
                      </label>
                      <select
                        value={paymentFilters.customerId}
                        onChange={(e) =>
                          setPaymentFilters({ ...paymentFilters, customerId: e.target.value })
                        }
                        className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                      >
                        <option value="">All Customers</option>
                        {customers.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">
                        From Date
                      </label>
                      <input
                        type="date"
                        value={paymentFilters.startDate}
                        onChange={(e) =>
                          setPaymentFilters({ ...paymentFilters, startDate: e.target.value })
                        }
                        className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">
                        To Date
                      </label>
                      <input
                        type="date"
                        value={paymentFilters.endDate}
                        onChange={(e) =>
                          setPaymentFilters({ ...paymentFilters, endDate: e.target.value })
                        }
                        className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-slate-400">
                KBP_Payments_YYYY-MM-DD.xlsx
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadModule("payments")}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Export All
                </button>
                <button
                  type="button"
                  onClick={() => downloadModule("payments", paymentFilters)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export Excel</span>
                </button>
              </div>
            </div>
          </div>

          {/* ------------------------------------------------------------------- */}
          {/* CARD 3: PROJECTS */}
          {/* ------------------------------------------------------------------- */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center border border-indigo-100">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Projects</h4>
                    <p className="text-[11px] text-slate-500">
                      {projects.length} project accounts
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFilter("projects")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  <Filter className="h-3 w-3" />
                  <span>Filters</span>
                  {expandedFilters.projects ? (
                    <ChevronUp className="h-3 w-3" />
                  ) : (
                    <ChevronDown className="h-3 w-3" />
                  )}
                </button>
              </div>

              <p className="text-xs text-slate-600">
                Project master records with 21 columns including contract, invoiced, collections, 7-component costs, estimated profits, and margin %.
              </p>

              {expandedFilters.projects && (
                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
                  <div>
                    <label className="text-[10px] font-semibold text-slate-500 uppercase">
                      Customer
                    </label>
                    <select
                      value={projectFilters.customerId}
                      onChange={(e) =>
                        setProjectFilters({ ...projectFilters, customerId: e.target.value })
                      }
                      className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                    >
                      <option value="">All Customers</option>
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-semibold text-slate-500 uppercase">
                      Status
                    </label>
                    <select
                      value={projectFilters.status}
                      onChange={(e) =>
                        setProjectFilters({ ...projectFilters, status: e.target.value })
                      }
                      className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                    >
                      <option value="">All Statuses</option>
                      <option value="planning">PLANNING</option>
                      <option value="in_progress">IN PROGRESS</option>
                      <option value="completed">COMPLETED</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-slate-400">
                KBP_Projects_YYYY-MM-DD.xlsx
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadModule("projects")}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Export All
                </button>
                <button
                  type="button"
                  onClick={() => downloadModule("projects", projectFilters)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export Excel</span>
                </button>
              </div>
            </div>
          </div>

          {/* ------------------------------------------------------------------- */}
          {/* CARD 4: EXPENSES */}
          {/* ------------------------------------------------------------------- */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-100">
                    <Receipt className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Expenses</h4>
                    <p className="text-[11px] text-slate-500">
                      {expenses.length} expense records
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFilter("expenses")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  <Filter className="h-3 w-3" />
                  <span>Filters</span>
                  {expandedFilters.expenses ? (
                    <ChevronUp className="h-3 w-3" />
                  ) : (
                    <ChevronDown className="h-3 w-3" />
                  )}
                </button>
              </div>

              <p className="text-xs text-slate-600">
                Direct project costs & segregated company overheads, categorized by transportation, food, accommodation, and general admin.
              </p>

              {expandedFilters.expenses && (
                <div className="space-y-2.5 bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">
                        Scope / Project
                      </label>
                      <select
                        value={expenseFilters.projectId}
                        onChange={(e) =>
                          setExpenseFilters({ ...expenseFilters, projectId: e.target.value })
                        }
                        className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                      >
                        <option value="">All (Project + Overhead)</option>
                        <option value="company_overhead">Company Overhead Only</option>
                        {projects.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">
                        Expense Type
                      </label>
                      <select
                        value={expenseFilters.expenseType}
                        onChange={(e) =>
                          setExpenseFilters({ ...expenseFilters, expenseType: e.target.value })
                        }
                        className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                      >
                        <option value="">All Types</option>
                        <option value="TRANSPORTATION">Transportation</option>
                        <option value="FOOD">Food & Allowances</option>
                        <option value="ACCOMMODATION">Accommodation</option>
                        <option value="OTHER">Other / Misc</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">
                        From Date
                      </label>
                      <input
                        type="date"
                        value={expenseFilters.startDate}
                        onChange={(e) =>
                          setExpenseFilters({ ...expenseFilters, startDate: e.target.value })
                        }
                        className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">
                        To Date
                      </label>
                      <input
                        type="date"
                        value={expenseFilters.endDate}
                        onChange={(e) =>
                          setExpenseFilters({ ...expenseFilters, endDate: e.target.value })
                        }
                        className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-slate-400">
                KBP_Expenses_YYYY-MM-DD.xlsx
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadModule("expenses")}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Export All
                </button>
                <button
                  type="button"
                  onClick={() => downloadModule("expenses", expenseFilters)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export Excel</span>
                </button>
              </div>
            </div>
          </div>

          {/* ------------------------------------------------------------------- */}
          {/* CARD 5: MATERIALS */}
          {/* ------------------------------------------------------------------- */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-lg bg-cyan-50 text-cyan-700 flex items-center justify-center border border-cyan-100">
                    <Package className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Materials</h4>
                    <p className="text-[11px] text-slate-500">
                      {materials.length} material procurement records
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFilter("materials")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  <Filter className="h-3 w-3" />
                  <span>Filters</span>
                  {expandedFilters.materials ? (
                    <ChevronUp className="h-3 w-3" />
                  ) : (
                    <ChevronDown className="h-3 w-3" />
                  )}
                </button>
              </div>

              <p className="text-xs text-slate-600">
                Quantity, unit rates, calculated total material cost (Qty × Rate), supplier details, and invoice/challan references.
              </p>

              {expandedFilters.materials && (
                <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
                  <div>
                    <label className="text-[10px] font-semibold text-slate-500 uppercase">
                      Project
                    </label>
                    <select
                      value={materialFilters.projectId}
                      onChange={(e) =>
                        setMaterialFilters({ ...materialFilters, projectId: e.target.value })
                      }
                      className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                    >
                      <option value="">All Projects</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-slate-400">
                KBP_Materials_YYYY-MM-DD.xlsx
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadModule("materials")}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Export All
                </button>
                <button
                  type="button"
                  onClick={() => downloadModule("materials", materialFilters)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export Excel</span>
                </button>
              </div>
            </div>
          </div>

          {/* ------------------------------------------------------------------- */}
          {/* CARD 6: LABOUR WAGES */}
          {/* ------------------------------------------------------------------- */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-lg bg-orange-50 text-orange-700 flex items-center justify-center border border-orange-100">
                    <HardHat className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Labour Wages</h4>
                    <p className="text-[11px] text-slate-500">
                      {labourRecords.length} wage records
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFilter("labour")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  <Filter className="h-3 w-3" />
                  <span>Filters</span>
                  {expandedFilters.labour ? (
                    <ChevronUp className="h-3 w-3" />
                  ) : (
                    <ChevronDown className="h-3 w-3" />
                  )}
                </button>
              </div>

              <p className="text-xs text-slate-600">
                Site labour records, days worked, daily rates, gross wage calculations (Days × Rate), advance payments, and remaining balance dues.
              </p>

              {expandedFilters.labour && (
                <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">
                        Project
                      </label>
                      <select
                        value={labourFilters.projectId}
                        onChange={(e) =>
                          setLabourFilters({ ...labourFilters, projectId: e.target.value })
                        }
                        className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                      >
                        <option value="">All Projects</option>
                        {projects.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">
                        Worker
                      </label>
                      <select
                        value={labourFilters.workerId}
                        onChange={(e) =>
                          setLabourFilters({ ...labourFilters, workerId: e.target.value })
                        }
                        className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                      >
                        <option value="">All Workers</option>
                        {workers.map((w) => (
                          <option key={w.id} value={w.id}>
                            {w.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-slate-400">
                KBP_Labour_Wages_YYYY-MM-DD.xlsx
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadModule("labour")}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Export All
                </button>
                <button
                  type="button"
                  onClick={() => downloadModule("labour", labourFilters)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export Excel</span>
                </button>
              </div>
            </div>
          </div>

          {/* ------------------------------------------------------------------- */}
          {/* CARD 7: SALARIES */}
          {/* ------------------------------------------------------------------- */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center border border-teal-100">
                    <Landmark className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Salaries</h4>
                    <p className="text-[11px] text-slate-500">
                      {salaries.length} payroll records
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFilter("salaries")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  <Filter className="h-3 w-3" />
                  <span>Filters</span>
                  {expandedFilters.salaries ? (
                    <ChevronUp className="h-3 w-3" />
                  ) : (
                    <ChevronDown className="h-3 w-3" />
                  )}
                </button>
              </div>

              <p className="text-xs text-slate-600">
                Staff payroll with project allocations vs company overhead, basic salary, bonuses, advances, deductions, and final net salaries.
              </p>

              {expandedFilters.salaries && (
                <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">
                        Scope / Project
                      </label>
                      <select
                        value={salaryFilters.projectId}
                        onChange={(e) =>
                          setSalaryFilters({ ...salaryFilters, projectId: e.target.value })
                        }
                        className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                      >
                        <option value="">All Salaries</option>
                        <option value="company_overhead">Company Overhead Only</option>
                        {projects.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">
                        Month (YYYY-MM)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 2026-08"
                        value={salaryFilters.month}
                        onChange={(e) =>
                          setSalaryFilters({ ...salaryFilters, month: e.target.value })
                        }
                        className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-slate-400">
                KBP_Salaries_YYYY-MM-DD.xlsx
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadModule("salaries")}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Export All
                </button>
                <button
                  type="button"
                  onClick={() => downloadModule("salaries", salaryFilters)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export Excel</span>
                </button>
              </div>
            </div>
          </div>

          {/* ------------------------------------------------------------------- */}
          {/* CARD 8: ATTENDANCE */}
          {/* ------------------------------------------------------------------- */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-lg bg-violet-50 text-violet-700 flex items-center justify-center border border-violet-100">
                    <CalendarCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Attendance</h4>
                    <p className="text-[11px] text-slate-500">
                      {attendanceRecords.length} attendance logs
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFilter("attendance")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  <Filter className="h-3 w-3" />
                  <span>Filters</span>
                  {expandedFilters.attendance ? (
                    <ChevronUp className="h-3 w-3" />
                  ) : (
                    <ChevronDown className="h-3 w-3" />
                  )}
                </button>
              </div>

              <p className="text-xs text-slate-600">
                Daily worker muster logs, statuses (PRESENT, HALF DAY, ABSENT), overtime hours, and computed earned wages.
              </p>

              {expandedFilters.attendance && (
                <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">
                        From Date
                      </label>
                      <input
                        type="date"
                        value={attendanceFilters.startDate}
                        onChange={(e) =>
                          setAttendanceFilters({
                            ...attendanceFilters,
                            startDate: e.target.value,
                          })
                        }
                        className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">
                        To Date
                      </label>
                      <input
                        type="date"
                        value={attendanceFilters.endDate}
                        onChange={(e) =>
                          setAttendanceFilters({
                            ...attendanceFilters,
                            endDate: e.target.value,
                          })
                        }
                        className="w-full mt-0.5 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-700"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-slate-400">
                KBP_Attendance_YYYY-MM-DD.xlsx
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadModule("attendance")}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Export All
                </button>
                <button
                  type="button"
                  onClick={() => downloadModule("attendance", attendanceFilters)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export Excel</span>
                </button>
              </div>
            </div>
          </div>

          {/* ------------------------------------------------------------------- */}
          {/* CARD 9: CUSTOMERS */}
          {/* ------------------------------------------------------------------- */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-100">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Customers</h4>
                  <p className="text-[11px] text-slate-500">
                    {customers.length} client accounts
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600">
                Customer directory with contact persons, phone, email, GSTIN numbers, billing addresses, project counts, total contracts, and balance dues.
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-slate-400">
                KBP_Customers_YYYY-MM-DD.xlsx
              </span>
              <button
                type="button"
                onClick={() => downloadModule("customers")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export Excel</span>
              </button>
            </div>
          </div>

          {/* ------------------------------------------------------------------- */}
          {/* CARD 10: WORKERS */}
          {/* ------------------------------------------------------------------- */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center border border-rose-100">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Workers</h4>
                  <p className="text-[11px] text-slate-500">
                    {workers.length} registered technicians & labourers
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600">
                Worker master records, trade designations, contact phones, base daily rates, accumulated attendance days, total wages, advances, and balances.
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-slate-400">
                KBP_Workers_YYYY-MM-DD.xlsx
              </span>
              <button
                type="button"
                onClick={() => downloadModule("workers")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export Excel</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
