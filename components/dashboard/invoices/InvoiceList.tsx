"use client";

import React, { useState } from "react";
import { Invoice, Project, Customer, Payment } from "@/types/dashboard";
import { InvoiceModal } from "./InvoiceModal";
import { InvoiceDetailModal } from "./InvoiceDetailModal";
import { PaymentModal } from "@/components/dashboard/payments/PaymentModal";
import { deleteInvoice } from "@/lib/actions/invoices";
import { formatINR, formatDate } from "@/lib/formatters";
import { calculateInvoiceFinancials } from "@/lib/calculations";
import {
  FileText,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  AlertCircle,
  Building2,
  Users,
  CheckCircle2,
  Clock,
  Eye,
  CreditCard,
  Loader2,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface InvoiceListProps {
  initialInvoices: Invoice[];
  projects: Project[];
  customers: Customer[];
  payments: Payment[];
  defaultProjectId?: string;
}

export function InvoiceList({
  initialInvoices,
  projects,
  customers,
  payments,
  defaultProjectId,
}: InvoiceListProps) {
  const router = useRouter();
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    defaultProjectId || "ALL"
  );
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);
  const [paymentModalInvoice, setPaymentModalInvoice] = useState<Invoice | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Sync state if initial props change
  React.useEffect(() => {
    setInvoices(initialInvoices);
  }, [initialInvoices]);

  // Compute enriched invoices with paid amounts & status
  const enrichedInvoices = invoices.map((inv) => {
    const { paidAmount, balanceDue, status } = calculateInvoiceFinancials(
      inv,
      payments
    );
    return {
      ...inv,
      paid_amount: paidAmount,
      balance_due: balanceDue,
      derived_status: status,
    };
  });

  // Filter invoices
  const filteredInvoices = enrichedInvoices.filter((inv) => {
    const matchesProject =
      selectedProjectId === "ALL" || inv.project_id === selectedProjectId;
    const matchesStatus =
      selectedStatus === "ALL" || inv.derived_status === selectedStatus;

    const cust = customers.find((c) => c.id === inv.customer_id);
    const custName = cust ? cust.name.toLowerCase() : "";
    const proj = projects.find((p) => p.id === inv.project_id);
    const projName = proj ? proj.name.toLowerCase() : "";

    const query = searchQuery.toLowerCase();
    const matchesSearch =
      inv.invoice_number.toLowerCase().includes(query) ||
      (inv.description && inv.description.toLowerCase().includes(query)) ||
      (inv.notes && inv.notes.toLowerCase().includes(query)) ||
      custName.includes(query) ||
      projName.includes(query);

    return matchesProject && matchesStatus && matchesSearch;
  });

  // Summary KPIs based on filtered (or all) records
  const totalInvoiced = filteredInvoices.reduce(
    (sum, inv) => sum + (Number(inv.total_amount) || 0),
    0
  );
  const totalPaid = filteredInvoices.reduce(
    (sum, inv) => sum + (Number(inv.paid_amount) || 0),
    0
  );
  const totalOutstanding = filteredInvoices.reduce(
    (sum, inv) => sum + (Number(inv.balance_due) || 0),
    0
  );
  const overdueCount = filteredInvoices.filter(
    (inv) => inv.derived_status === "OVERDUE"
  ).length;

  const handleDelete = async (id: string, number: string) => {
    if (
      !confirm(
        `Are you sure you want to delete Invoice #${number}? This will update outstanding calculations.`
      )
    ) {
      return;
    }
    setDeletingId(id);
    const res = await deleteInvoice(id);
    setDeletingId(null);
    if (res.success) {
      setInvoices((prev) => prev.filter((i) => i.id !== id));
      router.refresh();
    } else {
      alert(res.error || "Failed to delete invoice");
    }
  };

  const getCustomerName = (customerId: string) => {
    const c = customers.find((cust) => cust.id === customerId);
    return c ? c.name : "Unknown Customer";
  };

  const getProjectName = (projectId?: string | null) => {
    if (!projectId) return "General / Standalone";
    const p = projects.find((proj) => proj.id === projectId);
    return p ? p.name : "Unknown Project";
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "PAID":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="h-3 w-3" />
            Paid
          </span>
        );
      case "PARTIALLY_PAID":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
            <Clock className="h-3 w-3" />
            Partial
          </span>
        );
      case "OVERDUE":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-800">
            <AlertCircle className="h-3 w-3" />
            Overdue
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
            <Clock className="h-3 w-3" />
            Unpaid
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Invoiced */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Invoiced
            </span>
            <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <FileText className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-bold text-slate-900">
              {formatINR(totalInvoiced)}
            </span>
            <span className="text-xs text-slate-400 font-medium">
              {filteredInvoices.length} invoices
            </span>
          </div>
        </div>

        {/* Total Cash Received */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Cash Received
            </span>
            <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-bold text-emerald-600">
              {formatINR(totalPaid)}
            </span>
            <span className="text-xs text-emerald-600 font-medium">
              {totalInvoiced > 0
                ? `${Math.round((totalPaid / totalInvoiced) * 100)}% collected`
                : "0%"}
            </span>
          </div>
        </div>

        {/* Outstanding Balance */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Outstanding Balance
            </span>
            <div className="h-8 w-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-bold text-amber-600">
              {formatINR(totalOutstanding)}
            </span>
            <span className="text-xs text-slate-400 font-medium">Due from clients</span>
          </div>
        </div>

        {/* Overdue Count */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Overdue Invoices
            </span>
            <div className="h-8 w-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertCircle className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-bold text-rose-600">
              {overdueCount}
            </span>
            <span className="text-xs text-rose-500 font-medium">Action required</span>
          </div>
        </div>
      </div>

      {/* Action Bar: Search, Filters, New Button */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex flex-1 flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {/* Search Input */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by invoice #, client, project..."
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

          {/* Status Filter */}
          <div className="flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-brand-navy-900"
            >
              <option value="ALL">All Statuses</option>
              <option value="UNPAID">Unpaid</option>
              <option value="PARTIALLY_PAID">Partially Paid</option>
              <option value="PAID">Paid</option>
              <option value="OVERDUE">Overdue</option>
            </select>
          </div>
        </div>

        {/* Create Invoice Button */}
        <button
          type="button"
          onClick={() => {
            setEditingInvoice(null);
            setIsCreateModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-brand-navy-900 hover:bg-brand-navy-800 rounded-lg shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Invoice</span>
        </button>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        {filteredInvoices.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-800">No invoices found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {searchQuery || selectedProjectId !== "ALL" || selectedStatus !== "ALL"
                ? "No invoices match the selected search or filter criteria."
                : "No customer invoices have been recorded yet. Click 'New Invoice' to create one."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Date / Due</th>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4 text-right">Invoiced</th>
                  <th className="py-3 px-4 text-right">Paid</th>
                  <th className="py-3 px-4 text-right">Balance</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInvoices.map((inv) => (
                  <tr
                    key={inv.id}
                    className="hover:bg-slate-50/60 transition-colors group"
                  >
                    <td className="py-3 px-4 font-bold text-brand-navy-900 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setViewingInvoice(inv)}
                        className="hover:underline flex items-center gap-1.5 cursor-pointer text-left"
                      >
                        <span>{inv.invoice_number}</span>
                        <Eye className="h-3 w-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-800">
                        {formatDate(inv.date)}
                      </div>
                      {inv.due_date && (
                        <div className="text-[10px] text-slate-400">
                          Due: {formatDate(inv.due_date)}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800 whitespace-nowrap">
                      {getCustomerName(inv.customer_id)}
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap max-w-[180px] truncate">
                      {getProjectName(inv.project_id)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900 whitespace-nowrap">
                      {formatINR(inv.total_amount)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-emerald-600 whitespace-nowrap">
                      {formatINR(inv.paid_amount || 0)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-amber-600 whitespace-nowrap">
                      {formatINR(inv.balance_due || 0)}
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      {renderStatusBadge(inv.derived_status || "UNPAID")}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        {/* Quick Record Payment Button if balance > 0 */}
                        {(inv.balance_due || 0) > 0 && (
                          <button
                            type="button"
                            title="Record Payment"
                            onClick={() => {
                              setPaymentModalInvoice(inv);
                              setIsPaymentModalOpen(true);
                            }}
                            className="p-1 rounded-md text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                          >
                            <CreditCard className="h-3.5 w-3.5" />
                          </button>
                        )}

                        {/* View Details Button */}
                        <button
                          type="button"
                          title="View Details"
                          onClick={() => setViewingInvoice(inv)}
                          className="p-1 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>

                        {/* Edit Button */}
                        <button
                          type="button"
                          title="Edit Invoice"
                          onClick={() => {
                            setEditingInvoice(inv);
                            setIsCreateModalOpen(true);
                          }}
                          className="p-1 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>

                        {/* Delete Button */}
                        <button
                          type="button"
                          title="Delete Invoice"
                          disabled={deletingId === inv.id}
                          onClick={() => handleDelete(inv.id, inv.invoice_number)}
                          className="p-1 rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {deletingId === inv.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-rose-500" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Invoice Create/Edit Modal */}
      <InvoiceModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setEditingInvoice(null);
        }}
        invoice={editingInvoice}
        projects={projects}
        customers={customers}
        defaultProjectId={selectedProjectId !== "ALL" ? selectedProjectId : undefined}
        onSuccess={() => {
          router.refresh();
        }}
      />

      {/* Invoice Detail View Drawer/Modal */}
      <InvoiceDetailModal
        isOpen={!!viewingInvoice}
        onClose={() => setViewingInvoice(null)}
        invoice={viewingInvoice}
        projects={projects}
        customers={customers}
        payments={payments}
        onEdit={(inv) => {
          setEditingInvoice(inv);
          setIsCreateModalOpen(true);
        }}
        onRecordPayment={(inv) => {
          setPaymentModalInvoice(inv);
          setIsPaymentModalOpen(true);
        }}
      />

      {/* Payment Recording Modal (Quick trigger from Invoice) */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => {
          setIsPaymentModalOpen(false);
          setPaymentModalInvoice(null);
        }}
        invoices={invoices}
        projects={projects}
        customers={customers}
        defaultInvoiceId={paymentModalInvoice?.id}
        defaultCustomerId={paymentModalInvoice?.customer_id}
        defaultProjectId={paymentModalInvoice?.project_id || undefined}
        defaultAmount={paymentModalInvoice ? paymentModalInvoice.balance_due || paymentModalInvoice.total_amount : undefined}
        onSuccess={() => {
          router.refresh();
        }}
      />
    </div>
  );
}
