import { createServiceSupabase } from "@/lib/supabase/server";
import { VEHICLES } from "@/lib/fixtures/data";

/*
  Public, platform-wide counters for the homepage (social proof). Counted with the
  service role server-side (never exposed to the browser). Falls back to fixtures
  when Supabase isn't configured.
*/

export interface PlatformStats {
  activeVehicles: number;
  totalPageViews: number;
}

export async function getPlatformStats(): Promise<PlatformStats> {
  const service = createServiceSupabase();
  if (!service) {
    return {
      activeVehicles: VEHICLES.filter((v) => v.status === "active").length,
      totalPageViews: 0,
    };
  }

  const [vehicles, views] = await Promise.all([
    service
      .from("vehicles")
      .select("id", { count: "exact", head: true })
      .eq("status", "active")
      .in("moderation_status", ["approved", "not_required"])
      .is("deleted_at", null),
    service.from("analytics_events").select("id", { count: "exact", head: true }),
  ]);

  return {
    activeVehicles: vehicles.count ?? 0,
    totalPageViews: views.count ?? 0,
  };
}
