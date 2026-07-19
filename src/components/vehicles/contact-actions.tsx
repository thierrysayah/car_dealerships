"use client";

import { MessageCircle, Phone } from "lucide-react";

/*
  Contact buttons. We record a lead before handing off to WhatsApp/phone (spec §22)
  — best effort, non-blocking: contacting the seller must never be gated on it, and
  buyers are never asked to register first. When no backend is configured the lead
  call simply no-ops and the link still opens.
*/

function recordLead(vehicleId: string, channel: "whatsapp" | "phone") {
  try {
    const body = JSON.stringify({ vehicleId, channel, source: "marketplace" });
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/leads", new Blob([body], { type: "application/json" }));
    } else {
      void fetch("/api/leads", { method: "POST", body, keepalive: true });
    }
  } catch {
    // Never block the contact action on lead capture.
  }
}

export function ContactActions({
  vehicleId,
  whatsappHref,
  telHref,
  layout = "row",
}: {
  vehicleId: string;
  whatsappHref: string | null;
  telHref: string | null;
  layout?: "row" | "stack";
}) {
  const wrap =
    layout === "row" ? "flex gap-2" : "grid grid-cols-2 gap-2";

  return (
    <div className={wrap}>
      {whatsappHref && (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => recordLead(vehicleId, "whatsapp")}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-tag bg-petrol px-4 py-3 font-data text-sm font-semibold text-paper transition-colors hover:bg-petrol-ink"
        >
          <MessageCircle className="h-4 w-4" aria-hidden />
          WhatsApp
        </a>
      )}
      {telHref && (
        <a
          href={telHref}
          onClick={() => recordLead(vehicleId, "phone")}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-tag border border-petrol px-4 py-3 font-data text-sm font-semibold text-petrol transition-colors hover:bg-petrol-tint"
        >
          <Phone className="h-4 w-4" aria-hidden />
          Call
        </a>
      )}
    </div>
  );
}
