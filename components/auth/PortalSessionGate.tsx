"use client";

import React, { useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Loader2 } from "lucide-react";

export const PORTAL_SESSION_KEY = "kbp_portal_session";
export const PORTAL_LAST_ACTIVITY_KEY = "kbp_last_activity";
export const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

interface PortalSessionGateProps {
  children: React.ReactNode;
}

export function PortalSessionGate({ children }: PortalSessionGateProps) {
  const pathname = usePathname();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const lastActivityRef = useRef<number>(Date.now());
  const throttleTimerRef = useRef<NodeJS.Timeout | null>(null);

  // 1. Initial Browser Session Marker Check
  useEffect(() => {
    let isMounted = true;

    if (typeof window === "undefined") return;

    try {
      const sessionMarker = sessionStorage.getItem(PORTAL_SESSION_KEY);
      const storedLastActivity = Number(sessionStorage.getItem(PORTAL_LAST_ACTIVITY_KEY));

      if (sessionMarker === "active") {
        // Check if 30-minute inactivity has already expired
        if (storedLastActivity && Date.now() - storedLastActivity >= INACTIVITY_TIMEOUT_MS) {
          sessionStorage.removeItem(PORTAL_SESSION_KEY);
          sessionStorage.removeItem(PORTAL_LAST_ACTIVITY_KEY);
          if (isMounted) setIsAuthorized(false);
          window.location.replace("/login?reason=inactivity");
          return;
        }

        // Active valid session marker
        lastActivityRef.current = Date.now();
        sessionStorage.setItem(PORTAL_LAST_ACTIVITY_KEY, Date.now().toString());
        if (isMounted) setIsAuthorized(true);
      } else {
        // Marker missing in this browser session -> redirect to login without destroying cookies
        if (isMounted) setIsAuthorized(false);
        window.location.replace("/login?reason=new_session");
      }
    } catch {
      // If sessionStorage is unavailable, allow through (SSR server middleware guards auth)
      if (isMounted) setIsAuthorized(true);
    }

    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Track Route Changes as User Activity
  useEffect(() => {
    if (isAuthorized) {
      lastActivityRef.current = Date.now();
      try {
        sessionStorage.setItem(PORTAL_LAST_ACTIVITY_KEY, Date.now().toString());
      } catch {}
    }
  }, [pathname, isAuthorized]);

  // 3. User Inactivity Monitor & Event Listeners
  useEffect(() => {
    if (!isAuthorized) return;

    const recordActivity = () => {
      if (!throttleTimerRef.current) {
        throttleTimerRef.current = setTimeout(() => {
          lastActivityRef.current = Date.now();
          try {
            sessionStorage.setItem(PORTAL_LAST_ACTIVITY_KEY, Date.now().toString());
          } catch {}
          throttleTimerRef.current = null;
        }, 2500);
      }
    };

    const events = ["mousedown", "mousemove", "keydown", "touchstart", "scroll", "click"];
    events.forEach((evt) => {
      window.addEventListener(evt, recordActivity, { passive: true });
    });

    const checkInterval = setInterval(async () => {
      const storedLastActivity =
        Number(sessionStorage.getItem(PORTAL_LAST_ACTIVITY_KEY)) || lastActivityRef.current;
      const idleTime = Date.now() - Math.max(lastActivityRef.current, storedLastActivity);

      if (idleTime >= INACTIVITY_TIMEOUT_MS) {
        clearInterval(checkInterval);
        try {
          sessionStorage.removeItem(PORTAL_SESSION_KEY);
          sessionStorage.removeItem(PORTAL_LAST_ACTIVITY_KEY);
        } catch {}

        try {
          const supabase = createClient();
          await supabase.auth.signOut({ scope: "local" });
          await fetch("/auth/signout", { method: "POST", credentials: "same-origin" });
        } catch {}

        window.location.replace("/login?reason=inactivity");
      }
    }, 10000);

    return () => {
      clearInterval(checkInterval);
      if (throttleTimerRef.current) {
        clearTimeout(throttleTimerRef.current);
      }
      events.forEach((evt) => {
        window.removeEventListener(evt, recordActivity);
      });
    };
  }, [isAuthorized]);

  // Loading state while checking session marker
  if (isAuthorized === null) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-emerald-400" />
          <p className="text-xs text-slate-400 font-medium">Loading Business Portal...</p>
        </div>
      </div>
    );
  }

  if (isAuthorized === false) {
    return null;
  }

  return <>{children}</>;
}
