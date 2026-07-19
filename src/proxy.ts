import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

// Next 16 "proxy" convention (formerly "middleware"). Refreshes the Supabase
// session and guards private routes on every request.
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Run on app routes, excluding static assets and images.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
