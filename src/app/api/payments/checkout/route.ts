import { NextResponse } from "next/server";
import { z } from "zod";
import { createListingCheckout } from "@/services/checkout";

const bodySchema = z.object({ vehicleId: z.string().uuid() });

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }
    const { checkoutUrl } = await createListingCheckout(parsed.data.vehicleId);
    return NextResponse.json({ checkoutUrl });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Checkout failed." },
      { status: 400 },
    );
  }
}
