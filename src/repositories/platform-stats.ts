import { createServiceSupabase } from "@/lib/supabase/server";
import { VEHICLES } from "@/lib/fixtures/data";

/*
  Platform-wide counters + a page-views trend, surfaced in the dealer-tier board on
  the homepage. Counted with the service role server-side (never exposed to the
  browser). Falls back to fixtures when Supabase isn't configured.
*/

export interface PlatformStats {
  activeVehicles: number;
  totalPageViews: number;
  viewsByDay: { day: string; views: number }[]; // last 14 days, gap-filled
}

const TREND_DAYS = 14;

function emptyTrend(): { day: string; views: number }[] {
  return Array.from({ length: TREND_DAYS }, (_, i) => ({
    day: new Date(Date.now() - (TREND_DAYS - 1 - i) * 86400000).toISOString().slice(0, 10),
    views: 0,
  }));
}

export async function getPlatformStats(): Promise<PlatformStats> {
  const service = createServiceSupabase();
  if (!service) {
    return {
      activeVehicles: VEHICLES.filter((v) => v.status === "active").length,
      totalPageViews: 0,
      viewsByDay: emptyTrend(),
    };
  }

  const trendSince = new Date(Date.now() - (TREND_DAYS - 1) * 86400000);
  const [vehicles, views, trend] = await Promise.all([
    service
      .from("vehicles")
      .select("id", { count: "exact", head: true })
      .eq("status", "active")
      .in("moderation_status", ["approved", "not_required"])
      .is("deleted_at", null),
    service.from("analytics_events").select("id", { count: "exact", head: true }),
    service
      .from("analytics_events")
      .select("created_at")
      .gte("created_at", trendSince.toISOString()),
  ]);

  const counts = new Map<string, number>();
  for (const r of (trend.data ?? []) as { created_at: string }[]) {
    const day = r.created_at.slice(0, 10);
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  const viewsByDay = emptyTrend().map((d) => ({ day: d.day, views: counts.get(d.day) ?? 0 }));

  return {
    activeVehicles: vehicles.count ?? 0,
    totalPageViews: views.count ?? 0,
    viewsByDay,
  };
}
