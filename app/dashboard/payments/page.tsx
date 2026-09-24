import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/Container";
import { PaymentList } from "@/components/dashboard/payments/PaymentList";
import { BackButton } from "@/components/dashboard/BackButton";
import { CreditCard } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams?: { project?: string };
}) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Parallel fetch payments, invoices, projects, customers
  const [paymentsRes, invoicesRes, projectsRes, customersRes] = await Promise.all([
    supabase
      .from("payments")
      .select("*")
      .is("deleted_at", null)
      .order("date", { ascending: false }),
    supabase
      .from("invoices")
      .select("*")
      .is("deleted_at", null)
      .order("date", { ascending: false }),
    supabase
      .from("projects")
      .select("*")
      .is("deleted_at", null)
      .order("name", { ascending: true }),
    supabase
      .from("customers")
      .select("*")
      .is("deleted_at", null)
      .order("name", { ascending: true }),
  ]);

  const payments = paymentsRes.data || [];
  const invoices = invoicesRes.data || [];
  const projects = projectsRes.data || [];
  const customers = customersRes.data || [];

  const defaultProjectId = searchParams?.project || undefined;

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="border-b border-slate-200 bg-white py-6">
        <Container size="default">
          <div className="space-y-3">
            <BackButton href="/dashboard" label="Back to Dashboard" />

            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-brand-navy-900 text-white flex items-center justify-center shadow-xs">
                <CreditCard className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  Payments &amp; Collections
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Record and monitor client payments, bank transfers, transaction references, and cash receipts.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </div>

      {/* Main Content */}
      <Container size="default">
        <PaymentList
          initialPayments={payments}
          invoices={invoices}
          projects={projects}
          customers={customers}
          defaultProjectId={defaultProjectId}
        />
      </Container>
    </div>
  );
}
