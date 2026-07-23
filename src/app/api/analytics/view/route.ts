import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabase } from "@/lib/supabase/server";

/*
  Records a page-view event (spec §24, in-app analytics). The visitor key is a
  one-way hash of IP + user-agent + day — enough to dedupe visitors for a day,
  never a person and never stored raw. Best-effort: failures never block the page.
*/

// Lenient UUID shape (accepts seed-style ids too; the DB FK guarantees validity).
const idLike = z
  .string()
  .regex(/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/);

const schema = z.object({
  type: z.enum(["vehicle_view", "storefront_view"]),
  vehicleId: idLike.optional(),
  dealerId: idLike.optional(),
  source: z.string().max(40).optional(),
});

const SALT = process.env.ANALYTICS_SALT ?? process.env.CRON_SECRET ?? "sayarat-analytics";

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return new NextResponse(null, { status: 204 });

    const supabase = await createServerSupabase();
    if (!supabase) return new NextResponse(null, { status: 204 });

    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
    const ua = request.headers.get("user-agent") ?? "";
    const day = new Date().toISOString().slice(0, 10);
    const sessionHash = createHash("sha256").update(`${ip}|${ua}|${day}|${SALT}`).digest("hex");

    await supabase.from("analytics_events").insert({
      event_type: parsed.data.type,
      vehicle_id: parsed.data.vehicleId ?? null,
      dealer_id: parsed.data.dealerId ?? null,
      source: parsed.data.source ?? "marketplace",
      session_hash: sessionHash,
    });

    return new NextResponse(null, { status: 204 });
  } catch {
    return new NextResponse(null, { status: 204 });
  }
}
