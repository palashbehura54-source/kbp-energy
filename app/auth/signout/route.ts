import { createClient } from "@/lib/supabase/server";
import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  return handleSignOut(request);
}

export async function GET(request: NextRequest) {
  return handleSignOut(request);
}

async function handleSignOut(request: NextRequest) {
  const supabase = createClient();
  try {
    // Sign out locally without globally invalidating active sessions on other staff devices
    await supabase.auth.signOut({ scope: "local" });
  } catch (err) {
    console.error("Server signOut error:", err);
  }

  const reason = request.nextUrl.searchParams.get("reason");
  const loginPath = reason ? `/login?reason=${encodeURIComponent(reason)}` : "/login";
  const url = new URL(loginPath, request.url);
  const response = NextResponse.redirect(url, { status: 302 });

  // Expire all auth cookies in the response headers
  const allCookies = request.cookies.getAll();
  for (const c of allCookies) {
    if (
      c.name.startsWith("sb-") ||
      c.name.includes("auth-token") ||
      c.name.includes("supabase")
    ) {
      response.cookies.set(c.name, "", {
        path: "/",
        maxAge: 0,
        expires: new Date(0),
      });
    }
  }

  return response;
}
