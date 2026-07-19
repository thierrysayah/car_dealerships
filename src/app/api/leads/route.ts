import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabase } from "@/lib/supabase/server";

/*
  Capture a lead before the buyer is handed off to WhatsApp/phone (spec §22).
  Buyers are never required to register. Leads route to the vehicle's dealer or
  private seller — for admin-created dealer inventory that means the dealership,
  not the admin who created it.
*/

const schema = z.object({
  vehicleId: z.string().min(1),
  channel: z.enum(["whatsapp", "phone", "form", "email"]),
  source: z
    .enum(["marketplace", "dealer_storefront", "featured_listing", "direct_link", "search", "social"])
    .default("marketplace"),
  buyerName: z.string().max(120).optional(),
  buyerPhone: z.string().max(40).optional(),
  message: z.string().max(1000).optional(),
});

export async function POST(request: Request) {
  const supabase = await createServerSupabase();
  // Dev fallback: no backend configured — accept and no-op so contact still works.
  if (!supabase) return new NextResponse(null, { status: 204 });

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  const input = parsed.data;

  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("id, dealer_id, seller_profile_id, seller_type")
    .eq("id", input.vehicleId)
    .maybeSingle();

  if (!vehicle) {
    return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  let buyerProfileId: string | null = null;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("auth_user_id", user.id)
      .maybeSingle();
    buyerProfileId = profile?.id ?? null;
  }

  const { error } = await supabase.from("leads").insert({
    vehicle_id: vehicle.id,
    dealer_id: vehicle.seller_type === "dealer" ? vehicle.dealer_id : null,
    private_seller_profile_id:
      vehicle.seller_type === "private" ? vehicle.seller_profile_id : null,
    buyer_profile_id: buyerProfileId,
    buyer_name: input.buyerName ?? null,
    buyer_phone: input.buyerPhone ?? null,
    message: input.message ?? null,
    source: input.source,
    channel: input.channel,
    status: "new",
  });

  if (error) {
    return NextResponse.json({ error: "Could not record lead" }, { status: 500 });
  }
  return new NextResponse(null, { status: 201 });
}
