import React from "react";
import { RecentActivityItem } from "@/types/dashboard";
import { formatINR, formatDate } from "@/lib/formatters";
import {
  Activity,
  FileText,
  CreditCard,
  Package,
  HardHat,
  Receipt,
  Banknote,
} from "lucide-react";

interface RecentActivityFeedProps {
  activities: RecentActivityItem[];
}

export function RecentActivityFeed({ activities }: RecentActivityFeedProps) {
  const getIcon = (type: RecentActivityItem["type"]) => {
    switch (type) {
      case "INVOICE":
        return <FileText className="h-4 w-4 text-blue-600" />;
      case "PAYMENT":
        return <CreditCard className="h-4 w-4 text-emerald-600" />;
      case "MATERIAL":
        return <Package className="h-4 w-4 text-slate-600" />;
      case "LABOUR":
        return <HardHat className="h-4 w-4 text-purple-600" />;
      case "EXPENSE":
        return <Receipt className="h-4 w-4 text-amber-600" />;
      case "SALARY":
        return <Banknote className="h-4 w-4 text-emerald-600" />;
      default:
        return <Activity className="h-4 w-4 text-slate-600" />;
    }
  };

  const getBadgeClass = (variant: RecentActivityItem["badgeVariant"]) => {
    switch (variant) {
      case "blue":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "green":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "amber":
        return "bg-amber-50 text-amber-800 border-amber-200";
      case "purple":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "slate":
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-brand-navy-900" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Recent Activity Log
          </h3>
        </div>
        <span className="text-[11px] text-slate-400">
          Live business transaction audit
        </span>
      </div>

      {activities.length === 0 ? (
        <div className="py-8 text-center space-y-2">
          <p className="text-xs font-medium text-slate-600">
            No recent activity recorded yet.
          </p>
          <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
            Transactions, materials, invoices, and labour entries logged by your team will appear here in chronological order.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {activities.map((item) => (
            <div
              key={item.id}
              className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/60 px-2 rounded-lg transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-slate-50 border border-slate-200/80 shrink-0">
                  {getIcon(item.type)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-900 truncate">
                      {item.title}
                    </span>
                    <span
                      className={`inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-semibold border ${getBadgeClass(
                        item.badgeVariant
                      )}`}
                    >
                      {item.badgeText}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {item.subtitle} • {formatDate(item.date)}
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-xs font-bold text-slate-900 block">
                  {formatINR(item.amount)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
