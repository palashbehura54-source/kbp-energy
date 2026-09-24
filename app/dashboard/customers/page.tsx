import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/Container";
import { CustomerList } from "@/components/dashboard/customers/CustomerList";
import { BackButton } from "@/components/dashboard/BackButton";
import { Users } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch customers along with linked active projects count
  const [customersRes, projectsRes] = await Promise.all([
    supabase
      .from("customers")
      .select("*")
      .is("deleted_at", null)
      .order("name", { ascending: true }),
    supabase.from("projects").select("id, customer_id").is("deleted_at", null),
  ]);

  const customers = customersRes.data || [];
  const projects = projectsRes.data || [];

  const customerProjectCounts: Record<string, number> = {};
  for (const p of projects) {
    if (p.customer_id) {
      customerProjectCounts[p.customer_id] =
        (customerProjectCounts[p.customer_id] || 0) + 1;
    }
  }

  const customersWithCounts = customers.map((c) => ({
    ...c,
    project_count: customerProjectCounts[c.id] || 0,
  }));

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 bg-white py-6">
        <Container size="default">
          <div className="space-y-3">
            <BackButton href="/dashboard" label="Back to Dashboard" />

            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-brand-navy-900 text-white flex items-center justify-center shadow-xs">
                <Users className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  Customer &amp; Client Directory
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Manage commercial clients, billing entities, and contractor relationships.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </div>

      <Container size="default">
        <CustomerList initialCustomers={customersWithCounts} />
      </Container>
    </div>
  );
}
