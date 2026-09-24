"use client";

import React, { useState } from "react";
import { Payment, Invoice, Project, Customer } from "@/types/dashboard";
import { PaymentModal } from "./PaymentModal";
import { deletePayment } from "@/lib/actions/payments";
import { formatINR, formatDate } from "@/lib/formatters";
import {
  CreditCard,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Building2,
  Users,
  FileText,
  Loader2,
  CheckCircle2,
  ArrowDownLeft,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface PaymentListProps {
  initialPayments: Payment[];
  invoices: Invoice[];
  projects: Project[];
  customers: Customer[];
  defaultProjectId?: string;
}

export function PaymentList({
  initialPayments,
  invoices,
  projects,
  customers,
  defaultProjectId,
}: PaymentListProps) {
  const router = useRouter();
  const [payments, setPayments] = useState<Payment[]>(initialPayments);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    defaultProjectId || "ALL"
  );
  const [selectedMethod, setSelectedMethod] = useState<string>("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Sync state if initial props change
  React.useEffect(() => {
    setPayments(initialPayments);
  }, [initialPayments]);

  const filteredPayments = payments.filter((p) => {
    const matchesProject =
      selectedProjectId === "ALL" || p.project_id === selectedProjectId;
    const matchesMethod =
      selectedMethod === "ALL" || p.payment_method === selectedMethod;

    const cust = customers.find((c) => c.id === p.customer_id);
    const custName = cust ? cust.name.toLowerCase() : "";
    const proj = projects.find((pr) => pr.id === p.project_id);
    const projName = proj ? proj.name.toLowerCase() : "";
    const inv = invoices.find((i) => i.id === p.invoice_id);
    const invNum = inv ? inv.invoice_number.toLowerCase() : "";

    const query = searchQuery.toLowerCase();
    const matchesSearch =
      custName.includes(query) ||
      projName.includes(query) ||
      invNum.includes(query) ||
      (p.reference_number && p.reference_number.toLowerCase().includes(query)) ||
      (p.notes && p.notes.toLowerCase().includes(query)) ||
      (p.payment_method && p.payment_method.toLowerCase().includes(query));

    return matchesProject && matchesMethod && matchesSearch;
  });

  const totalCollected = filteredPayments.reduce(
    (sum, p) => sum + (Number(p.amount) || 0),
    0
  );

  const bankOrUpiTotal = filteredPayments
    .filter((p) => ["Bank Transfer", "UPI", "NEFT/RTGS"].includes(p.payment_method))
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  const chequeOrCashTotal = filteredPayments
    .filter((p) => ["Cheque", "Cash"].includes(p.payment_method))
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  const handleDelete = async (payment: Payment) => {
    if (
      !confirm(
        `Are you sure you want to delete payment of ${formatINR(payment.amount)} from ${
          getCustomerName(payment.customer_id)
        }? This will immediately update outstanding balances.`
      )
    ) {
      return;
    }
    setDeletingId(payment.id);
    const res = await deletePayment(payment.id, payment.project_id, payment.invoice_id);
    setDeletingId(null);
    if (res.success) {
      setPayments((prev) => prev.filter((p) => p.id !== payment.id));
      router.refresh();
    } else {
      alert(res.error || "Failed to delete payment record");
    }
  };

  const getCustomerName = (customerId: string) => {
    const c = customers.find((cust) => cust.id === customerId);
    return c ? c.name : "Unknown Customer";
  };

  const getProjectName = (projectId?: string | null) => {
    if (!projectId) return "General / Unassigned";
    const p = projects.find((proj) => proj.id === projectId);
    return p ? p.name : "Unknown Project";
  };

  const getInvoiceNumber = (invoiceId?: string | null) => {
    if (!invoiceId) return null;
    const inv = invoices.find((i) => i.id === invoiceId);
    return inv ? inv.invoice_number : null;
  };

  return (
    <div className="space-y-6">
      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Collections */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Receipts
            </span>
            <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ArrowDownLeft className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-bold text-emerald-600">
              {formatINR(totalCollected)}
            </span>
            <span className="text-xs text-slate-400 font-medium">
              {filteredPayments.length} transactions
            </span>
          </div>
        </div>

        {/* Bank & Digital Transfers */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Bank & UPI
            </span>
            <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <CreditCard className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-bold text-slate-900">
              {formatINR(bankOrUpiTotal)}
            </span>
            <span className="text-xs text-blue-600 font-medium">
              {totalCollected > 0
                ? `${Math.round((bankOrUpiTotal / totalCollected) * 100)}%`
                : "0%"}
            </span>
          </div>
        </div>

        {/* Cheque & Cash */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Cheque & Cash
            </span>
            <div className="h-8 w-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-bold text-slate-900">
              {formatINR(chequeOrCashTotal)}
            </span>
            <span className="text-xs text-amber-600 font-medium">Physical receipts</span>
          </div>
        </div>

        {/* Average Transaction */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Avg. Transaction
            </span>
            <div className="h-8 w-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <FileText className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-bold text-purple-600">
              {formatINR(
                filteredPayments.length > 0
                  ? Math.round(totalCollected / filteredPayments.length)
                  : 0
              )}
            </span>
            <span className="text-xs text-slate-400 font-medium">per payment</span>
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex flex-1 flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {/* Search Input */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by client, invoice #, ref / UTR..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
            />
          </div>

          {/* Project Filter */}
          <div className="flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
            >
              <option value="ALL">All Projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Method Filter */}
          <div className="flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <select
              value={selectedMethod}
              onChange={(e) => setSelectedMethod(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
            >
              <option value="ALL">All Methods</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="UPI">UPI</option>
              <option value="Cheque">Cheque</option>
              <option value="Cash">Cash</option>
            </select>
          </div>
        </div>

        {/* Record Payment Button */}
        <button
          type="button"
          onClick={() => {
            setEditingPayment(null);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-brand-navy-900 hover:bg-brand-navy-800 rounded-lg shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Record Payment</span>
        </button>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        {filteredPayments.length === 0 ? (
          <div className="p-12 text-center">
            <CreditCard className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-800">No payment records found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {searchQuery || selectedProjectId !== "ALL" || selectedMethod !== "ALL"
                ? "No payments match the selected search or filter criteria."
                : "No customer receipts have been logged yet. Click 'Record Payment' to add one."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Payment Method</th>
                  <th className="py-3 px-4">Reference / UTR</th>
                  <th className="py-3 px-4 text-right">Amount (₹)</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPayments.map((p) => {
                  const invNumber = getInvoiceNumber(p.invoice_id);
                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-50/60 transition-colors group"
                    >
                      <td className="py-3 px-4 font-semibold text-slate-800 whitespace-nowrap">
                        {formatDate(p.date)}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">
                        {getCustomerName(p.customer_id)}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap max-w-[180px] truncate">
                        {getProjectName(p.project_id)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {invNumber ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-100">
                            #{invNumber}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Direct Advance</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          {p.payment_method}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                        {p.reference_number || "—"}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-emerald-600 whitespace-nowrap">
                        {formatINR(p.amount)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          {/* Edit Button */}
                          <button
                            type="button"
                            title="Edit Payment"
                            onClick={() => {
                              setEditingPayment(p);
                              setIsModalOpen(true);
                            }}
                            className="p-1 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>

                          {/* Delete Button */}
                          <button
                            type="button"
                            title="Delete Payment"
                            disabled={deletingId === p.id}
                            onClick={() => handleDelete(p)}
                            className="p-1 rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {deletingId === p.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin text-rose-500" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingPayment(null);
        }}
        payment={editingPayment}
        invoices={invoices}
        projects={projects}
        customers={customers}
        defaultProjectId={selectedProjectId !== "ALL" ? selectedProjectId : undefined}
        onSuccess={() => {
          router.refresh();
        }}
      />
    </div>
  );
}
