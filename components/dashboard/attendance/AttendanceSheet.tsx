"use client";

import React, { useState, useMemo } from "react";
import { Worker, AttendanceRecord } from "@/types/dashboard";
import { saveBatchAttendance, AttendanceEntry } from "@/lib/actions/attendance";
import { formatDate } from "@/lib/formatters";
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  Save,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Sparkles,
  RotateCcw,
} from "lucide-react";

interface AttendanceSheetProps {
  activeWorkers: Worker[];
  initialAttendance: AttendanceRecord[];
}

type AttendanceStatus = "Present" | "Absent" | "Half Day" | "Leave" | "Holiday";

export function AttendanceSheet({
  activeWorkers,
  initialAttendance,
}: AttendanceSheetProps) {
  const [viewMode, setViewMode] = useState<"batch" | "daily">("batch");
  const [selectedDailyDate, setSelectedDailyDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [batchEndOffset, setBatchEndOffset] = useState<number>(0); // 0 = ending today, -5 = earlier
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Generate 5 consecutive dates for batch view based on offset
  const batchDates = useMemo(() => {
    const dates: string[] = [];
    const base = new Date();
    base.setDate(base.getDate() + batchEndOffset);

    for (let i = 4; i >= 0; i--) {
      const d = new Date(base);
      d.setDate(base.getDate() - i);
      dates.push(d.toISOString().split("T")[0]);
    }
    return dates;
  }, [batchEndOffset]);

  // Local grid state: map `${workerId}_${date}` -> status
  const [gridState, setGridState] = useState<Record<string, AttendanceStatus>>(() => {
    const state: Record<string, AttendanceStatus> = {};
    for (const a of initialAttendance) {
      state[`${a.worker_id}_${a.attendance_date}`] = a.status as AttendanceStatus;
    }
    return state;
  });

  const getStatus = (workerId: string, date: string): AttendanceStatus => {
    return gridState[`${workerId}_${date}`] || "Present"; // Default to Present for streamlined entry
  };

  const setStatus = (workerId: string, date: string, status: AttendanceStatus) => {
    setGridState((prev) => ({
      ...prev,
      [`${workerId}_${date}`]: status,
    }));
  };

  const cycleStatus = (workerId: string, date: string) => {
    const current = getStatus(workerId, date);
    let next: AttendanceStatus = "Present";
    if (current === "Present") next = "Absent";
    else if (current === "Absent") next = "Half Day";
    else if (current === "Half Day") next = "Leave";
    else if (current === "Leave") next = "Present";
    setStatus(workerId, date, next);
  };

  const markAllForDate = (date: string, status: AttendanceStatus) => {
    setGridState((prev) => {
      const updated = { ...prev };
      for (const w of activeWorkers) {
        updated[`${w.id}_${date}`] = status;
      }
      return updated;
    });
  };

  const handleSaveBatch = async (datesToSave: string[]) => {
    if (activeWorkers.length === 0) return;
    setLoading(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    const entries: AttendanceEntry[] = [];
    for (const d of datesToSave) {
      for (const w of activeWorkers) {
        const s = getStatus(w.id, d);
        entries.push({
          worker_id: w.id,
          attendance_date: d,
          status: s,
        });
      }
    }

    const res = await saveBatchAttendance(entries);
    setLoading(false);

    if (res.success) {
      setSuccessMessage(
        `Successfully saved attendance logs for ${entries.length} worker-day records.`
      );
      setTimeout(() => setSuccessMessage(null), 4000);
    } else {
      setErrorMessage(res.error || "Failed to save attendance.");
    }
  };

  const getStatusBadge = (status: AttendanceStatus) => {
    switch (status) {
      case "Present":
        return {
          label: "Present",
          bgClass: "bg-emerald-600 text-white hover:bg-emerald-700",
          short: "P",
        };
      case "Absent":
        return {
          label: "Absent",
          bgClass: "bg-red-600 text-white hover:bg-red-700",
          short: "A",
        };
      case "Half Day":
        return {
          label: "Half Day",
          bgClass: "bg-amber-500 text-white hover:bg-amber-600",
          short: "HD",
        };
      case "Leave":
        return {
          label: "Leave",
          bgClass: "bg-slate-500 text-white hover:bg-slate-600",
          short: "L",
        };
      default:
        return {
          label: status,
          bgClass: "bg-slate-400 text-white",
          short: "?",
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Safeguard Banner */}
      <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-4 flex items-start gap-3 text-xs text-indigo-950">
        <ShieldAlert className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-sm block mb-0.5">
            Locked Financial Safeguard: Attendance Presence ≠ Labour Cost
          </span>
          <p className="text-indigo-800 leading-relaxed">
            Attendance records physical presence on site. Financial labour costs are calculated strictly from approved labour records (Days × Daily Rate). You can record daily or enter several days in batch mode after field work periods.
          </p>
        </div>
      </div>

      {/* Control & Mode Switcher Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        {/* Mode Toggle */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setViewMode("batch")}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
              viewMode === "batch"
                ? "bg-white text-brand-navy-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Multi-Day Batch Grid (5 Days)
          </button>
          <button
            type="button"
            onClick={() => setViewMode("daily")}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
              viewMode === "daily"
                ? "bg-white text-brand-navy-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Single-Day Fast Entry
          </button>
        </div>

        {/* Feedback / Save Actions */}
        <div className="flex items-center gap-3">
          {successMessage && (
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg animate-fade-in">
              {successMessage}
            </span>
          )}
          {errorMessage && (
            <span className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg animate-fade-in">
              {errorMessage}
            </span>
          )}

          <button
            type="button"
            disabled={loading || activeWorkers.length === 0}
            onClick={() =>
              handleSaveBatch(viewMode === "batch" ? batchDates : [selectedDailyDate])
            }
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>
              {viewMode === "batch" ? "Save Batch Attendance" : "Save Daily Attendance"}
            </span>
          </button>
        </div>
      </div>

      {activeWorkers.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-8 sm:p-12 text-center space-y-3">
          <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <CalendarCheck className="h-6 w-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">
            No Active Workers Found
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Please add or activate workers in the Workers directory to start marking daily site attendance.
          </p>
        </div>
      ) : viewMode === "batch" ? (
        /* ========================================================================= */
        /* MODE 1: MULTI-DAY BATCH GRID (Rows = Workers, Columns = 5 Dates)          */
        /* ========================================================================= */
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden space-y-4 p-5">
          {/* Batch Date Window Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                5-Day Batch Window
              </span>
              <span className="text-xs text-slate-500 font-medium">
                ({formatDate(batchDates[0])} &rarr; {formatDate(batchDates[4])})
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setBatchEndOffset((prev) => prev - 5)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Earlier 5 Days</span>
              </button>

              <button
                type="button"
                onClick={() => setBatchEndOffset(0)}
                disabled={batchEndOffset === 0}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
              >
                Today
              </button>

              <button
                type="button"
                onClick={() => setBatchEndOffset((prev) => prev + 5)}
                disabled={batchEndOffset >= 0}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
              >
                <span>Later 5 Days</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
            <span>
              Tip: Click any attendance cell to cycle quickly between <strong>Present &rarr; Absent &rarr; Half Day &rarr; Leave</strong>.
            </span>
          </div>

          {/* Grid Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left text-xs whitespace-nowrap">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 min-w-[180px]">Worker Name</th>
                  {batchDates.map((date) => (
                    <th key={date} className="py-3 px-3 text-center min-w-[120px]">
                      <div className="font-bold text-slate-900">{formatDate(date)}</div>
                      <div className="flex items-center justify-center gap-1 mt-1">
                        <button
                          type="button"
                          onClick={() => markAllForDate(date, "Present")}
                          className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                          title="Mark all present on this date"
                        >
                          All P
                        </button>
                        <button
                          type="button"
                          onClick={() => markAllForDate(date, "Absent")}
                          className="text-[9px] px-1.5 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                          title="Mark all absent on this date"
                        >
                          All A
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeWorkers.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{w.name}</div>
                      <span className="text-[10px] text-slate-400 font-medium">
                        {w.worker_type}
                      </span>
                    </td>

                    {batchDates.map((date) => {
                      const status = getStatus(w.id, date);
                      const badge = getStatusBadge(status);
                      return (
                        <td key={date} className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => cycleStatus(w.id, date)}
                            className={`w-full py-1.5 px-2 rounded-lg text-xs font-bold transition-all shadow-2xs select-none cursor-pointer active:scale-95 ${badge.bgClass}`}
                            title="Click to cycle status (P → A → HD → L)"
                          >
                            {badge.label}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* ========================================================================= */
        /* MODE 2: SINGLE-DAY FAST ENTRY VIEW                                        */
        /* ========================================================================= */
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
          {/* Date Picker & Mass Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-400" />
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Attendance Date:
              </label>
              <input
                type="date"
                value={selectedDailyDate}
                onChange={(e) => setSelectedDailyDate(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-navy-900 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => markAllForDate(selectedDailyDate, "Present")}
                className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold hover:bg-emerald-100"
              >
                Mark All Present
              </button>
              <button
                type="button"
                onClick={() => markAllForDate(selectedDailyDate, "Absent")}
                className="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs font-semibold hover:bg-red-100"
              >
                Mark All Absent
              </button>
            </div>
          </div>

          {/* Workers List for Single Day */}
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
            {activeWorkers.map((w) => {
              const currentStatus = getStatus(w.id, selectedDailyDate);
              return (
                <div
                  key={w.id}
                  className="p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70"
                >
                  <div>
                    <span className="font-bold text-xs sm:text-sm text-slate-900 block">
                      {w.name}
                    </span>
                    <span className="text-[11px] text-slate-500 font-medium">
                      {w.worker_type} • Daily Rate: ₹{w.default_daily_rate}
                    </span>
                  </div>

                  {/* Quick Status Buttons */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(["Present", "Absent", "Half Day", "Leave"] as AttendanceStatus[]).map(
                      (st) => {
                        const active = currentStatus === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setStatus(w.id, selectedDailyDate, st)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                              active
                                ? st === "Present"
                                  ? "bg-emerald-600 text-white shadow-xs"
                                  : st === "Absent"
                                  ? "bg-red-600 text-white shadow-xs"
                                  : st === "Half Day"
                                  ? "bg-amber-500 text-white shadow-xs"
                                  : "bg-slate-700 text-white shadow-xs"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                          >
                            {st}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
