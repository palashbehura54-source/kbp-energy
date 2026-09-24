"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/layout/Logo";
import { createClient } from "@/lib/supabase/client";
import {
  Lock,
  Mail,
  KeyRound,
  ShieldAlert,
  ArrowLeft,
  Loader2,
  AlertCircle,
  Clock,
} from "lucide-react";

function LoginFormContent() {
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setErrorMessage(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMessage(error.message || "Invalid login credentials.");
        setLoading(false);
        return;
      }

      if (!data?.session || !data?.user) {
        setErrorMessage(
          "Authentication succeeded, but no active session was established. Please confirm your email address in Supabase."
        );
        setLoading(false);
        return;
      }

      // Establish fresh browser-session portal marker
      if (typeof window !== "undefined") {
        try {
          sessionStorage.setItem("kbp_portal_session", "active");
          sessionStorage.setItem("kbp_last_activity", Date.now().toString());
        } catch {
          // If sessionStorage is restricted, continue
        }
      }

      // Explicitly wait for @supabase/ssr to commit the session to document.cookie
      // This prevents the race condition where navigation occurs before the cookie is set,
      // causing middleware.ts to reject the request and redirect back to /login.
      let attempts = 0;
      while (attempts < 20) {
        if (document.cookie.includes("sb-") || document.cookie.includes("supabase") || document.cookie.includes("auth-token")) {
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, 50));
        attempts++;
      }

      // Perform full browser navigation to commit cookies and bypass stale client RSC cache
      window.location.assign("/dashboard");
    } catch {
      setErrorMessage(
        "Unable to connect to authentication service. Please ensure Supabase environment variables are configured."
      );
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <Container size="small">
        <div className="mx-auto max-w-md space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex justify-center mb-2">
              <Logo isLink={false} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Staff Portal Login
            </h1>
            <p className="text-xs text-slate-500">
              Authorized access for internal business administration &amp; accounting.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            {/* Inactivity Notice */}
            {reason === "inactivity" && (
              <div className="mb-4 rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800 flex items-start gap-2">
                <Clock className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                <p>Your session expired due to inactivity. Please sign in again.</p>
              </div>
            )}

            {/* New Session Notice */}
            {reason === "new_session" && (
              <div className="mb-4 rounded-lg bg-blue-50 border border-blue-200 p-3 text-xs text-blue-800 flex items-start gap-2">
                <Lock className="h-4 w-4 shrink-0 mt-0.5 text-blue-600" />
                <p>New browser session detected. Please sign in to continue.</p>
              </div>
            )}

            {/* Error Notice */}
            {errorMessage && (
              <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                <p>{errorMessage}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Email Address
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Mail className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@kbpenergy.com"
                    className="w-full rounded-md border border-slate-300 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-navy-900 focus:outline-none focus:ring-1 focus:ring-brand-navy-900"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Password
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <KeyRound className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-md border border-slate-300 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-navy-900 focus:outline-none focus:ring-1 focus:ring-brand-navy-900"
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={loading}
                  className="w-full justify-center"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing In...
                    </>
                  ) : (
                    <>
                      <Lock className="mr-2 h-4 w-4" />
                      Sign In to Dashboard
                    </>
                  )}
                </Button>
              </div>
            </form>

            <div className="mt-6 pt-6 border-t border-slate-100 text-center">
              <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-500" />
                <span>Restricted internal portal. Authorized personnel only.</span>
              </div>
            </div>
          </div>

          <div className="text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-brand-navy-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Public Website</span>
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[80vh] flex items-center justify-center bg-slate-50">
          <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
