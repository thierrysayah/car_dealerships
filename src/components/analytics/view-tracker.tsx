"use client";

import { useEffect, useRef } from "react";

/*
  Fires a single view event on mount (spec §24). Client-side + fire-and-forget so
  it never blocks render; keepalive lets it complete even if the user navigates.
*/
export function ViewTracker({
  type,
  vehicleId,
  dealerId,
  source = "marketplace",
}: {
  type: "vehicle_view" | "storefront_view";
  vehicleId?: string;
  dealerId?: string | null;
  source?: string;
}) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    fetch("/api/analytics/view", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type, vehicleId, dealerId: dealerId ?? undefined, source }),
      keepalive: true,
    }).catch(() => {});
  }, [type, vehicleId, dealerId, source]);
  return null;
}
