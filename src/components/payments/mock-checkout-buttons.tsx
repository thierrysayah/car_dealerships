"use client";

import { useTransition } from "react";
import { completeMockCheckout, type MockCheckoutInput } from "@/features/payments/mock-actions";

export function MockCheckoutButtons({ input }: { input: MockCheckoutInput }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="mt-6 flex flex-col gap-3">
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => completeMockCheckout(input, "succeeded"))}
        className="rounded-tag bg-petrol px-5 py-3 font-data text-sm font-semibold text-paper transition-colors hover:bg-petrol-ink disabled:opacity-50"
      >
        {pending ? "Processing…" : "Pay now (test)"}
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => completeMockCheckout(input, "cancelled"))}
        className="rounded-tag border border-line px-5 py-3 font-data text-sm font-medium text-ink-soft disabled:opacity-50"
      >
        Cancel payment
      </button>
    </div>
  );
}
