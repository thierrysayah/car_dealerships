import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { dashboardPathForRole } from "@/features/auth/redirect";

/** Exchange the auth code (magic link / OAuth) for a session, then redirect. */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next");

  if (code) {
    const supabase = await createServerSupabase();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        if (next) return NextResponse.redirect(`${origin}${next}`);
        // No explicit destination — route by role.
        const {
          data: { user },
        } = await supabase.auth.getUser();
        const { data: profile } = user
          ? await supabase
              .from("profiles")
              .select("platform_role")
              .eq("auth_user_id", user.id)
              .single()
          : { data: null };
        return NextResponse.redirect(
          `${origin}${dashboardPathForRole(profile?.platform_role)}`,
        );
      }
    }
  }
  return NextResponse.redirect(`${origin}/login?error=auth`);
}
