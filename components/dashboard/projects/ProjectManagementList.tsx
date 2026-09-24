"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ProjectWithFinancials, Customer } from "@/types/dashboard";
import { ProjectModal } from "./ProjectModal";
import { deleteProject } from "@/lib/actions/projects";
import { formatINR, formatDate, getProjectStatusBadge } from "@/lib/formatters";
import {
  Building2,
  Plus,
  Search,
  Filter,
  Calendar,
  ExternalLink,
  Edit2,
  Archive,
  Loader2,
  DollarSign,
  TrendingUp,
} from "lucide-react";

interface ProjectManagementListProps {
  initialProjects: ProjectWithFinancials[];
  customers: Customer[];
}

export function ProjectManagementList({
  initialProjects,
  customers,
}: ProjectManagementListProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectWithFinancials | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredProjects = initialProjects.filter((p) => {
    const q = search.toLowerCase();
    const matchesSearch =
      p.name.toLowerCase().includes(q) ||
      (p.customer?.company_name || p.customer?.name || "")
        .toLowerCase()
        .includes(q);

    const matchesStatus =
      statusFilter === "ALL" || p.status.toUpperCase() === statusFilter.toUpperCase();

    return matchesSearch && matchesStatus;
  });

  const handleArchive = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to archive project "${name}"?`)) {
      return;
    }
    setDeletingId(id);
    await deleteProject(id);
    setDeletingId(null);
  };

  return (
    <div className="space-y-6">
      {/* Search & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search projects or clients..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-navy-900 focus:outline-none bg-slate-50 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-700 font-medium focus:ring-2 focus:ring-brand-navy-900 focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="ONGOING">Active / Ongoing</option>
              <option value="PENDING">Planned / Pending</option>
              <option value="COMPLETED">Completed</option>
              <option value="ON_HOLD">On Hold</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingProject(null);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-brand-navy-900 text-white text-xs font-semibold hover:bg-brand-navy-800 transition-colors shadow-sm cursor-pointer"
        >
          <Plus className="h-4 w-4 text-emerald-400" />
          <span>New Project</span>
        </button>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-8 sm:p-12 text-center space-y-3">
          <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Building2 className="h-6 w-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">
            No projects found.
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Create your first project contract to begin managing customer requirements, material tracking, and labour.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingProject(null);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create First Project</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((p) => {
            const statusBadge = getProjectStatusBadge(p.status);
            const customerName =
              p.customer?.company_name || p.customer?.name || "Independent Client";

            return (
              <div
                key={p.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 leading-tight">
                        {p.name}
                      </h4>
                      <span className="text-xs font-medium text-slate-500 block mt-1">
                        Client: {customerName}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${statusBadge.className}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${statusBadge.dotColor}`} />
                      {statusBadge.label}
                    </span>
                  </div>

                  {(p.start_date || p.end_date) && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span>
                        {formatDate(p.start_date)} → {formatDate(p.end_date)}
                      </span>
                    </div>
                  )}

                  {/* Financial Snapshot */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
                    <div className="rounded-lg bg-slate-50 p-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">
                        Contract Value
                      </span>
                      <span className="font-bold text-slate-900">
                        {formatINR(p.financials.contractAmount)}
                      </span>
                    </div>

                    <div className="rounded-lg bg-emerald-50/60 p-2">
                      <span className="text-[10px] font-bold text-emerald-700 uppercase block">
                        Est. Profit
                      </span>
                      <span className="font-bold text-emerald-800">
                        {formatINR(p.financials.estimatedProjectProfit)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <Link
                    href={`/dashboard/projects/${p.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-navy-900 hover:text-emerald-700 transition-colors"
                  >
                    <span>Open Workspace</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProject(p);
                        setIsModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg text-slate-600 hover:text-brand-navy-900 hover:bg-slate-100 transition-colors"
                      title="Edit Project"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === p.id}
                      onClick={() => handleArchive(p.id, p.name)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors"
                      title="Archive Project"
                    >
                      {deletingId === p.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-500" />
                      ) : (
                        <Archive className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Project Modal */}
      <ProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        project={editingProject}
        customers={customers}
      />
    </div>
  );
}
