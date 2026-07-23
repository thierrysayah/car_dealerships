import { createServerSupabase } from "@/lib/supabase/server";

/*
  Per-dealer analytics, aggregated from the in-app analytics_events (views) and
  leads (WhatsApp/phone/enquiries) tables. Runs as the signed-in dealer member or
  platform staff (RLS scopes to the dealer). Aggregation is done in JS over the
  last 30 days — fine at MVP volumes; swap to SQL views if traffic grows.
*/

const WINDOW_DAYS = 30;

function since(days = WINDOW_DAYS): string {
  return new Date(Date.now() - days * 86400000).toISOString();
}

export interface DealerGlimpse {
  listingViews: number; // distinct visitors to this dealer's listings
  storefrontVisitors: number;
  whatsappClicks: number;
  phoneClicks: number;
  enquiries: number;
  activeCount: number;
  inventoryValueMinor: number;
  topByViews: { vehicleId: string; title: string; views: number }[];
}

/* eslint-disable @typescript-eslint/no-explicit-any */
async function fetchEvents(dealerId: string) {
  const supabase = await createServerSupabase();
  if (!supabase) return { events: [] as any[], leads: [] as any[], active: [] as any[] };

  const [events, leads, active] = await Promise.all([
    supabase
      .from("analytics_events")
      .select("event_type, vehicle_id, source, session_hash, created_at")
      .eq("dealer_id", dealerId)
      .gte("created_at", since()),
    supabase
      .from("leads")
      .select("channel, vehicle_id, created_at")
      .eq("dealer_id", dealerId)
      .gte("created_at", since()),
    supabase
      .from("vehicles")
      .select("price_minor")
      .eq("dealer_id", dealerId)
      .eq("status", "active")
      .is("deleted_at", null),
  ]);

  return {
    events: events.data ?? [],
    leads: leads.data ?? [],
    active: active.data ?? [],
  };
}

const distinct = (rows: any[], type: string) =>
  new Set(rows.filter((r) => r.event_type === type).map((r) => r.session_hash)).size;
/* eslint-enable @typescript-eslint/no-explicit-any */

export async function getDealerGlimpse(dealerId: string): Promise<DealerGlimpse> {
  const supabase = await createServerSupabase();
  const { events, leads, active } = await fetchEvents(dealerId);

  // Top listings by distinct viewers (top 3), with titles.
  const per = new Map<string, Set<string>>();
  for (const e of events.filter((x) => x.event_type === "vehicle_view" && x.vehicle_id)) {
    if (!per.has(e.vehicle_id)) per.set(e.vehicle_id, new Set());
    per.get(e.vehicle_id)!.add(e.session_hash);
  }
  const top = [...per.entries()]
    .map(([vehicleId, set]) => ({ vehicleId, views: set.size }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 3);

  const titles = new Map<string, string>();
  if (supabase && top.length) {
    const { data } = await supabase
      .from("vehicles")
      .select("id, year, make:make_id(name), model:model_id(name)")
      .in("id", top.map((t) => t.vehicleId));
    type TitleRow = {
      id: string;
      year: number | null;
      make: { name: string } | null;
      model: { name: string } | null;
    };
    for (const v of (data ?? []) as unknown as TitleRow[]) {
      titles.set(v.id, [v.year, v.make?.name, v.model?.name].filter(Boolean).join(" "));
    }
  }

  return {
    listingViews: distinct(events, "vehicle_view"),
    storefrontVisitors: distinct(events, "storefront_view"),
    whatsappClicks: leads.filter((l) => l.channel === "whatsapp").length,
    phoneClicks: leads.filter((l) => l.channel === "phone").length,
    enquiries: leads.length,
    activeCount: active.length,
    inventoryValueMinor: active.reduce((s, v) => s + Number(v.price_minor ?? 0), 0),
    topByViews: top.map((t) => ({ ...t, title: titles.get(t.vehicleId) ?? "Listing" })),
  };
}

export interface DealerAnalyticsDetail {
  viewsByDay: { day: string; visitors: number }[];
  topByViews: { vehicleId: string; title: string; views: number }[];
  topByEnquiries: { vehicleId: string; title: string; enquiries: number }[];
  sources: { source: string; count: number }[];
  channels: { channel: string; count: number }[];
  conversionPct: number; // contacts / listing-viewers
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function getDealerAnalyticsDetail(
  dealerId: string,
): Promise<DealerAnalyticsDetail> {
  const supabase = await createServerSupabase();
  const { events, leads } = await fetchEvents(dealerId);

  // Views by day (distinct visitors per day).
  const byDay = new Map<string, Set<string>>();
  for (const e of events.filter((x) => x.event_type === "vehicle_view")) {
    const day = String(e.created_at).slice(0, 10);
    if (!byDay.has(day)) byDay.set(day, new Set());
    byDay.get(day)!.add(e.session_hash);
  }
  const viewsByDay = [...byDay.entries()]
    .map(([day, set]) => ({ day, visitors: set.size }))
    .sort((a, b) => a.day.localeCompare(b.day));

  // Top listings by views / enquiries.
  const viewsPerVehicle = new Map<string, Set<string>>();
  for (const e of events.filter((x) => x.event_type === "vehicle_view" && x.vehicle_id)) {
    if (!viewsPerVehicle.has(e.vehicle_id)) viewsPerVehicle.set(e.vehicle_id, new Set());
    viewsPerVehicle.get(e.vehicle_id)!.add(e.session_hash);
  }
  const enqPerVehicle = new Map<string, number>();
  for (const l of leads.filter((x) => x.vehicle_id)) {
    enqPerVehicle.set(l.vehicle_id, (enqPerVehicle.get(l.vehicle_id) ?? 0) + 1);
  }

  const vehicleIds = [...new Set([...viewsPerVehicle.keys(), ...enqPerVehicle.keys()])];
  const titles = new Map<string, string>();
  if (supabase && vehicleIds.length) {
    const { data } = await supabase
      .from("vehicles")
      .select("id, year, make:make_id(name), model:model_id(name)")
      .in("id", vehicleIds);
    for (const v of (data ?? []) as any[]) {
      titles.set(v.id, [v.year, v.make?.name, v.model?.name].filter(Boolean).join(" "));
    }
  }

  const topByViews = [...viewsPerVehicle.entries()]
    .map(([vehicleId, set]) => ({ vehicleId, title: titles.get(vehicleId) ?? "Listing", views: set.size }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 5);
  const topByEnquiries = [...enqPerVehicle.entries()]
    .map(([vehicleId, count]) => ({ vehicleId, title: titles.get(vehicleId) ?? "Listing", enquiries: count }))
    .sort((a, b) => b.enquiries - a.enquiries)
    .slice(0, 5);

  // Sources + channels.
  const sourceMap = new Map<string, number>();
  for (const e of events) sourceMap.set(e.source ?? "direct", (sourceMap.get(e.source ?? "direct") ?? 0) + 1);
  const channelMap = new Map<string, number>();
  for (const l of leads) channelMap.set(l.channel, (channelMap.get(l.channel) ?? 0) + 1);

  const viewers = distinct(events, "vehicle_view");
  const contacts = leads.length;
  const conversionPct = viewers > 0 ? Math.round((contacts / viewers) * 100) : 0;

  return {
    viewsByDay,
    topByViews,
    topByEnquiries,
    sources: [...sourceMap.entries()].map(([source, count]) => ({ source, count })).sort((a, b) => b.count - a.count),
    channels: [...channelMap.entries()].map(([channel, count]) => ({ channel, count })).sort((a, b) => b.count - a.count),
    conversionPct,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */
