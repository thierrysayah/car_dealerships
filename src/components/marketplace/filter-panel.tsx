"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BODY_TYPES,
  FUEL_TYPES,
  SELLER_TYPES,
  TRANSMISSIONS,
} from "@/types/enums";
import { label } from "@/lib/format";

/*
  Marketplace filters. Writes directly to the URL search params so filter state is
  shareable, server-rendered, and back-button friendly. Uses native controls for
  reliability and accessibility; styling stays quiet to keep focus on the results.
*/

const FIELD =
  "w-full rounded-tag border border-line bg-surface px-2.5 py-2 text-sm text-ink outline-none focus-visible:border-petrol";
const LABEL = "eyebrow mb-1.5 block";

function Select({
  name,
  value,
  onChange,
  options,
  anyLabel,
}: {
  name: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  anyLabel: string;
}) {
  return (
    <select
      name={name}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={FIELD}
    >
      <option value="">{anyLabel}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {label(o)}
        </option>
      ))}
    </select>
  );
}

export function FilterPanel({ onApply }: { onApply?: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const get = (k: string) => params.get(k) ?? "";

  const setParam = useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(params.toString());
      if (value) next.set(key, value);
      else next.delete(key);
      next.delete("page");
      router.push(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [params, pathname, router],
  );

  const hasFilters = Array.from(params.keys()).some(
    (k) => !["sort", "view", "page", "q"].includes(k),
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-ink">Filters</h2>
        {hasFilters && (
          <button
            type="button"
            onClick={() => router.push(pathname, { scroll: false })}
            className="font-data text-xs text-petrol underline-offset-2 hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      <div>
        <span className={LABEL}>Seller</span>
        <Select
          name="sellerType"
          value={get("sellerType")}
          onChange={(v) => setParam("sellerType", v)}
          options={SELLER_TYPES}
          anyLabel="Any seller"
        />
      </div>

      <div>
        <span className={LABEL}>Make</span>
        <input
          name="make"
          defaultValue={get("make")}
          placeholder="Any make"
          onBlur={(e) => setParam("make", e.target.value.trim())}
          onKeyDown={(e) => {
            if (e.key === "Enter") setParam("make", e.currentTarget.value.trim());
          }}
          className={FIELD}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <span className={LABEL}>Price min ($)</span>
          <input
            type="number"
            inputMode="numeric"
            defaultValue={get("priceMin")}
            placeholder="0"
            onBlur={(e) => setParam("priceMin", e.target.value)}
            className={`${FIELD} font-data`}
          />
        </div>
        <div>
          <span className={LABEL}>Price max ($)</span>
          <input
            type="number"
            inputMode="numeric"
            defaultValue={get("priceMax")}
            placeholder="Any"
            onBlur={(e) => setParam("priceMax", e.target.value)}
            className={`${FIELD} font-data`}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <span className={LABEL}>Year from</span>
          <input
            type="number"
            inputMode="numeric"
            defaultValue={get("yearMin")}
            placeholder="Any"
            onBlur={(e) => setParam("yearMin", e.target.value)}
            className={`${FIELD} font-data`}
          />
        </div>
        <div>
          <span className={LABEL}>Max mileage</span>
          <input
            type="number"
            inputMode="numeric"
            defaultValue={get("mileageMax")}
            placeholder="Any"
            onBlur={(e) => setParam("mileageMax", e.target.value)}
            className={`${FIELD} font-data`}
          />
        </div>
      </div>

      <div>
        <span className={LABEL}>Body type</span>
        <Select
          name="bodyType"
          value={get("bodyType")}
          onChange={(v) => setParam("bodyType", v)}
          options={BODY_TYPES}
          anyLabel="Any body type"
        />
      </div>

      <div>
        <span className={LABEL}>Fuel</span>
        <Select
          name="fuelType"
          value={get("fuelType")}
          onChange={(v) => setParam("fuelType", v)}
          options={FUEL_TYPES}
          anyLabel="Any fuel"
        />
      </div>

      <div>
        <span className={LABEL}>Transmission</span>
        <Select
          name="transmission"
          value={get("transmission")}
          onChange={(v) => setParam("transmission", v)}
          options={TRANSMISSIONS}
          anyLabel="Any transmission"
        />
      </div>

      <div>
        <span className={LABEL}>City</span>
        <input
          name="city"
          defaultValue={get("city")}
          placeholder="Any city"
          onBlur={(e) => setParam("city", e.target.value.trim())}
          className={FIELD}
        />
      </div>

      {onApply && (
        <button
          type="button"
          onClick={onApply}
          className="w-full rounded-tag bg-petrol px-4 py-2.5 font-data text-sm font-semibold text-paper hover:bg-petrol-ink"
        >
          Show results
        </button>
      )}
    </div>
  );
}
