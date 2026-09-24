"use client";

import React from "react";
import { Invoice, Project, Customer, Payment } from "@/types/dashboard";
import { formatINR, formatDate } from "@/lib/formatters";
import { calculateInvoiceFinancials } from "@/lib/calculations";
import {
  X,
  FileText,
  Building2,
  Calendar,
  CreditCard,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  ExternalLink,
} from "lucide-react";

interface InvoiceDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice | null;
  projects: Project[];
  customers: Customer[];
  payments: Payment[];
  onRecordPayment?: (invoice: Invoice) => void;
  onEdit?: (invoice: Invoice) => void;
}

export function InvoiceDetailModal({
  isOpen,
  onClose,
  invoice,
  projects,
  customers,
  payments,
  onRecordPayment,
  onEdit,
}: InvoiceDetailModalProps) {
  if (!isOpen || !invoice) return null;

  const customer = customers.find((c) => c.id === invoice.customer_id);
  const project = projects.find((p) => p.id === invoice.project_id);

  // Filter linked payments
  const linkedPayments = payments.filter(
    (p) => p.invoice_id === invoice.id && !p.deleted_at
  );

  const { paidAmount, balanceDue, status } = calculateInvoiceFinancials(
    invoice,
    linkedPayments
  );

  const getStatusBadge = (st: string) => {
    switch (st) {
      case "PAID":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="h-3 w-3" />
            Paid
          </span>
        );
      case "PARTIALLY_PAID":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            <Clock className="h-3 w-3" />
            Partially Paid
          </span>
        );
      case "OVERDUE":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">
            <AlertCircle className="h-3 w-3" />
            Overdue
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
            <Clock className="h-3 w-3" />
            Unpaid
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold">Invoice #{invoice.invoice_number}</h2>
                {getStatusBadge(status)}
              </div>
              <p className="text-xs text-slate-400">
                Issued on {formatDate(invoice.date)}
                {invoice.due_date ? ` • Due on ${formatDate(invoice.due_date)}` : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Client & Project Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Billed To Client
              </span>
              <p className="text-sm font-bold text-slate-900">
                {customer?.name || "Unassigned Customer"}
              </p>
              {customer?.company_name && (
                <p className="text-xs text-slate-600">{customer.company_name}</p>
              )}
              {customer?.phone && (
                <p className="text-xs text-slate-500 mt-1">Phone: {customer.phone}</p>
              )}
              {customer?.gst_number && (
                <p className="text-xs text-slate-500">GSTIN: {customer.gst_number}</p>
              )}
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Project Link
              </span>
              <p className="text-sm font-bold text-slate-900">
                {project ? project.name : "Standalone / General Invoice"}
              </p>
              {project && (
                <p className="text-xs text-slate-500 mt-1">
                  Contract Value: {formatINR(project.contract_amount)}
                </p>
              )}
              {invoice.description && (
                <p className="text-xs text-slate-600 mt-1 italic">
                  &ldquo;{invoice.description}&rdquo;
                </p>
              )}
            </div>
          </div>

          {/* Financial Totals Summary */}
          <div className="p-4 rounded-xl bg-brand-navy-900 text-white grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-[11px] text-slate-400 font-medium">Invoice Total</p>
              <p className="text-lg font-bold text-white mt-0.5">
                {formatINR(invoice.total_amount)}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Subtotal: {formatINR(invoice.subtotal)}
              </p>
            </div>
            <div className="border-x border-slate-700">
              <p className="text-[11px] text-emerald-300 font-medium">Cash Received</p>
              <p className="text-lg font-bold text-emerald-400 mt-0.5">
                {formatINR(paidAmount)}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                {linkedPayments.length} Payment(s)
              </p>
            </div>
            <div>
              <p className="text-[11px] text-amber-300 font-medium">Balance Due</p>
              <p className="text-lg font-bold text-amber-400 mt-0.5">
                {formatINR(balanceDue)}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                GST: {formatINR(invoice.gst_amount)}
              </p>
            </div>
          </div>

          {/* Linked Payments Table */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <CreditCard className="h-4 w-4 text-emerald-600" />
                Linked Payment Records ({linkedPayments.length})
              </h3>
              {balanceDue > 0 && onRecordPayment && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onRecordPayment(invoice);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-md transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Record Payment</span>
                </button>
              )}
            </div>

            {linkedPayments.length === 0 ? (
              <div className="p-4 text-center rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500">
                No payments recorded against this invoice yet.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
                    <tr>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Amount</th>
                      <th className="py-2.5 px-3">Method</th>
                      <th className="py-2.5 px-3">Reference</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {linkedPayments.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/50">
                        <td className="py-2 px-3 font-medium text-slate-800">
                          {formatDate(p.date)}
                        </td>
                        <td className="py-2 px-3 font-bold text-emerald-600">
                          {formatINR(p.amount)}
                        </td>
                        <td className="py-2 px-3 text-slate-600">
                          {p.payment_method}
                        </td>
                        <td className="py-2 px-3 text-slate-500">
                          {p.reference_number || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Notes */}
          {invoice.notes && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
              <span className="font-semibold text-slate-700 block mb-0.5">Notes:</span>
              <p className="whitespace-pre-wrap">{invoice.notes}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <div>
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(invoice);
                }}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                Edit Invoice
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
