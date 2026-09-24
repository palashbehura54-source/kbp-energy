"use client";

import React, { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { LogOut, Loader2 } from "lucide-react";
import { PORTAL_SESSION_KEY, PORTAL_LAST_ACTIVITY_KEY } from "@/components/auth/PortalSessionGate";

export function SignOutButton({ className }: { className?: string }) {
  const [loading, setLoading] = useState(false);

  const handleSignOut = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    // 1. Clear portal-session marker from browser tab
    if (typeof window !== "undefined") {
      sessionStorage.removeItem(PORTAL_SESSION_KEY);
      sessionStorage.removeItem(PORTAL_LAST_ACTIVITY_KEY);
      sessionStorage.clear();
    }

    try {
      // 2. Invalidate local session via Supabase Browser client (without global multi-device revocation)
      const supabase = createClient();
      await supabase.auth.signOut({ scope: "local" });
    } catch (err) {
      console.error("Client signOut error:", err);
    }

    try {
      // 3. Call server route handler to clear all server cookies for this browser session
      await fetch("/auth/signout", {
        method: "POST",
        credentials: "same-origin",
      });
    } catch (err) {
      console.error("Server signOut route error:", err);
    }

    // 4. Clear any residual auth cookies from client storage
    if (typeof document !== "undefined") {
      const cookies = document.cookie.split(";");
      for (const cookie of cookies) {
        const eqPos = cookie.indexOf("=");
        const name = eqPos > -1 ? cookie.slice(0, eqPos).trim() : cookie.trim();
        if (
          name.startsWith("sb-") ||
          name.includes("auth-token") ||
          name.includes("supabase")
        ) {
          document.cookie = `${name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT; Max-Age=0;`;
        }
      }
    }

    // 5. Perform full browser reload navigation to /login
    window.location.assign("/login");
  };

  return (
    <form action="/auth/signout" method="POST" onSubmit={handleSignOut} className="inline-block">
      <button
        type="submit"
        disabled={loading}
        className={
          className ||
          "inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 hover:text-red-700 hover:border-red-200 transition-colors cursor-pointer disabled:opacity-60"
        }
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-500" />
        ) : (
          <LogOut className="h-3.5 w-3.5 text-slate-500" />
        )}
        <span>{loading ? "Signing Out..." : "Sign Out"}</span>
      </button>
    </form>
  );
}
