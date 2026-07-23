"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setActiveDealer } from "@/features/dealers/switch-action";

export function DealerSwitcher({
  dealers,
  activeId,
}: {
  dealers: { dealerId: string; dealerName: string }[];
  activeId: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <label className="flex items-center gap-2">
      <span className="eyebrow">Dealership</span>
      <select
        value={activeId}
        disabled={pending}
        onChange={(e) => {
          const id = e.target.value;
          startTransition(async () => {
            await setActiveDealer(id);
            router.refresh();
          });
        }}
        className="rounded-tag border border-line bg-surface px-3 py-2 font-data text-sm text-ink outline-none focus-visible:border-petrol"
      >
        {dealers.map((d) => (
          <option key={d.dealerId} value={d.dealerId}>
            {d.dealerName}
          </option>
        ))}
      </select>
    </label>
  );
}
