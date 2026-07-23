"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { ACTIVE_DEALER_COOKIE } from "./membership";

/** Set which dealership the dealer dashboard acts on (for multi-dealer / staff users). */
export async function setActiveDealer(dealerId: string) {
  (await cookies()).set(ACTIVE_DEALER_COOKIE, dealerId, {
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 90,
  });
  revalidatePath("/dashboard/dealer");
}
