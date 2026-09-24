import React from "react";
import { AttendanceSummary } from "@/types/dashboard";
import {
  CalendarCheck,
  UserCheck,
  UserX,
  Clock,
  ShieldAlert,
  Calendar,
} from "lucide-react";

interface AttendanceSummaryCardProps {
  summary: AttendanceSummary;
}

export function AttendanceSummaryCard({ summary }: AttendanceSummaryCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-indigo-50 text-indigo-700">
            <CalendarCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Worker Attendance &amp; Presence Summary
            </h3>
            <p className="text-xs text-slate-500">
              Physical worker presence tracking across field and plant sites.
            </p>
          </div>
        </div>

        <div className="text-xs text-slate-500 flex items-center gap-1 font-medium bg-slate-50 px-3 py-1.5 rounded-md border border-slate-200">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          <span>Total Logs: {summary.totalRecords}</span>
        </div>
      </div>

      {/* Attendance Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 mb-1">
            <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>Present</span>
          </div>
          <div className="text-xl font-extrabold text-emerald-900">
            {summary.presentCount}
          </div>
          <span className="text-[10px] text-emerald-700">Full day presence</span>
        </div>

        <div className="rounded-lg bg-red-50/70 border border-red-200 p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-red-800 mb-1">
            <UserX className="h-3.5 w-3.5 text-red-600" />
            <span>Absent</span>
          </div>
          <div className="text-xl font-extrabold text-red-900">
            {summary.absentCount}
          </div>
          <span className="text-[10px] text-red-700">Recorded absent</span>
        </div>

        <div className="rounded-lg bg-amber-50/70 border border-amber-200 p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 mb-1">
            <Clock className="h-3.5 w-3.5 text-amber-600" />
            <span>Half Day</span>
          </div>
          <div className="text-xl font-extrabold text-amber-900">
            {summary.halfDayCount}
          </div>
          <span className="text-[10px] text-amber-700">Partial shift</span>
        </div>

        <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
            <span>Leave</span>
          </div>
          <div className="text-xl font-extrabold text-slate-900">
            {summary.leaveCount}
          </div>
          <span className="text-[10px] text-slate-500">Approved leave</span>
        </div>

        <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
            <span>Holiday</span>
          </div>
          <div className="text-xl font-extrabold text-slate-900">
            {summary.holidayCount}
          </div>
          <span className="text-[10px] text-slate-500">Site off / holiday</span>
        </div>
      </div>

      {/* Locked Financial Safeguard Banner */}
      <div className="rounded-lg bg-indigo-50/60 border border-indigo-200/80 p-3 flex items-start gap-2.5 text-xs text-indigo-900">
        <ShieldAlert className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold block">
            Financial Safeguard Active: Attendance ≠ Labour Financial Cost
          </span>
          <p className="text-[11px] text-indigo-800 mt-0.5">
            Attendance logs physical site presence for operational oversight. Financial labour wage expenses are calculated strictly from approved labour records based on logged days and daily wage rates.
          </p>
        </div>
      </div>
    </div>
  );
}
