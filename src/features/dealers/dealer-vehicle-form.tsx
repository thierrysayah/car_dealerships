"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  BODY_TYPES,
  CONDITIONS,
  CURRENCIES,
  FUEL_TYPES,
  MILEAGE_UNITS,
  TRANSMISSIONS,
  type Currency,
  type PublicationPolicy,
} from "@/types/enums";
import { label } from "@/lib/format";
import { minorToMajor, toMinor } from "@/lib/money";
import type { Make, Model } from "@/repositories/catalog";
import type { Branch } from "@/repositories/branches";
import { modelsForMake } from "@/features/vehicles/actions";
import { PhotoUploader } from "@/features/vehicles/photo-uploader";
import type { VehicleImageRecord } from "@/features/vehicles/image-types";
import type { ListingInput } from "@/features/vehicles/schema";
import {
  saveDealerVehicle,
  publishDealerVehicle,
  submitDealerVehicle,
} from "./inventory-actions";

type Values = Record<string, string | number | boolean | undefined>;

const field =
  "w-full rounded-tag border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none focus-visible:border-petrol";

function Field({ label: lbl, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="eyebrow mb-1.5 block">{lbl}</span>
      {children}
    </label>
  );
}

const opts = (values: readonly string[]) =>
  values.map((v) => (
    <option key={v} value={v}>
      {label(v)}
    </option>
  ));

export function DealerVehicleForm({
  dealerId,
  vehicleId,
  initial,
  makes,
  initialModels = [],
  branches,
  policy,
  initialImages = [],
}: {
  dealerId: string;
  vehicleId?: string;
  initial?: ListingInput;
  makes: Make[];
  initialModels?: Model[];
  branches: Branch[];
  policy: PublicationPolicy;
  initialImages?: VehicleImageRecord[];
}) {
  const router = useRouter();
  const [id, setId] = useState<string | null>(vehicleId ?? null);
  const [models, setModels] = useState<Model[]>(initialModels);
  const [values, setValues] = useState<Values>(() => {
    const seed: Values = { currency: "USD", mileageUnit: "km", ...(initial as Values) };
    if (initial?.priceMinor != null && initial.currency) {
      seed.priceMajor = minorToMajor(initial.priceMinor, initial.currency);
      delete seed.priceMinor;
    }
    return seed;
  });
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const directPublish = policy === "direct_publish";

  const set = (k: string, v: string | number | boolean | undefined) =>
    setValues((s) => ({ ...s, [k]: v === "" ? undefined : v }));

  async function onMake(makeId: string) {
    set("makeId", makeId);
    set("modelId", undefined);
    setModels(await modelsForMake(makeId));
  }

  function payload(): Values {
    const { priceMajor, ...rest } = values;
    const p: Values = { ...rest };
    if (priceMajor !== undefined && priceMajor !== "") {
      p.priceMinor = toMinor(Number(priceMajor), (values.currency as Currency) ?? "USD");
    }
    return p;
  }

  async function save(): Promise<string | null> {
    const res = await saveDealerVehicle(dealerId, id, payload());
    if (!res.ok) {
      setError(res.error ?? "Please check the form.");
      return null;
    }
    if (res.id) setId(res.id);
    return res.id ?? id;
  }

  function onSaveDraft() {
    setError(null);
    setNotice(null);
    startTransition(async () => {
      const savedId = await save();
      if (savedId) {
        setNotice("Draft saved.");
        router.refresh();
      }
    });
  }

  function onPublishOrSubmit() {
    setError(null);
    setNotice(null);
    startTransition(async () => {
      const savedId = await save();
      if (!savedId) return;
      const res = directPublish
        ? await publishDealerVehicle(dealerId, savedId)
        : await submitDealerVehicle(dealerId, savedId);
      if (!res.ok) {
        setError(res.error ?? "Could not publish.");
        return;
      }
      router.push("/dashboard/dealer/inventory");
      router.refresh();
    });
  }

  return (
    <div className="max-w-3xl space-y-5">
      <div className="rounded-card border border-line bg-surface p-5 sm:p-6">
        <p className="eyebrow mb-4">Vehicle</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Make">
            <select className={field} value={(values.makeId as string) ?? ""} onChange={(e) => onMake(e.target.value)}>
              <option value="">Select</option>
              {makes.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Model">
            <select
              className={field}
              value={(values.modelId as string) ?? ""}
              onChange={(e) => set("modelId", e.target.value)}
              disabled={!values.makeId}
            >
              <option value="">{values.makeId ? "Select" : "Choose a make first"}</option>
              {models.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Year">
            <input type="number" className={field} value={(values.year as number) ?? ""} onChange={(e) => set("year", e.target.value)} />
          </Field>
          <Field label="Branch">
            <select className={field} value={(values.branchId as string) ?? ""} onChange={(e) => set("branchId", e.target.value)}>
              <option value="">Select a branch</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Price">
            <div className="flex gap-2">
              <input type="number" className={field} placeholder="12000" value={(values.priceMajor as number) ?? ""} onChange={(e) => set("priceMajor", e.target.value)} />
              <select className={cn(field, "w-24")} value={(values.currency as string) ?? "USD"} onChange={(e) => set("currency", e.target.value)}>
                {opts(CURRENCIES)}
              </select>
            </div>
          </Field>
          <Field label="Mileage">
            <div className="flex gap-2">
              <input type="number" className={field} value={(values.mileage as number) ?? ""} onChange={(e) => set("mileage", e.target.value)} />
              <select className={cn(field, "w-20")} value={(values.mileageUnit as string) ?? "km"} onChange={(e) => set("mileageUnit", e.target.value)}>
                {opts(MILEAGE_UNITS)}
              </select>
            </div>
          </Field>
        </div>

        <p className="eyebrow mb-3 mt-6">Details</p>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Transmission">
            <select className={field} value={(values.transmission as string) ?? ""} onChange={(e) => set("transmission", e.target.value)}>
              <option value="">—</option>{opts(TRANSMISSIONS)}
            </select>
          </Field>
          <Field label="Fuel">
            <select className={field} value={(values.fuelType as string) ?? ""} onChange={(e) => set("fuelType", e.target.value)}>
              <option value="">—</option>{opts(FUEL_TYPES)}
            </select>
          </Field>
          <Field label="Body type">
            <select className={field} value={(values.bodyType as string) ?? ""} onChange={(e) => set("bodyType", e.target.value)}>
              <option value="">—</option>{opts(BODY_TYPES)}
            </select>
          </Field>
          <Field label="Condition">
            <select className={field} value={(values.condition as string) ?? ""} onChange={(e) => set("condition", e.target.value)}>
              <option value="">—</option>{opts(CONDITIONS)}
            </select>
          </Field>
          <Field label="City">
            <input className={field} value={(values.city as string) ?? ""} onChange={(e) => set("city", e.target.value)} />
          </Field>
        </div>
        <div className="mt-4">
          <Field label="Description">
            <textarea className={cn(field, "min-h-24 resize-y")} value={(values.description as string) ?? ""} onChange={(e) => set("description", e.target.value)} />
          </Field>
        </div>
      </div>

      {/* Photos need a saved draft (vehicle id). */}
      <div className="rounded-card border border-line bg-surface p-5 sm:p-6">
        <p className="eyebrow mb-4">Photos</p>
        {id ? (
          <PhotoUploader vehicleId={id} initialImages={initialImages} />
        ) : (
          <p className="rounded-tag bg-amber/15 px-3 py-2 text-sm text-amber-ink">
            Save a draft first, then add photos.
          </p>
        )}
      </div>

      {error && <p className="rounded-tag bg-danger-tint px-3 py-2 text-sm text-danger">{error}</p>}
      {notice && <p className="rounded-tag bg-petrol-tint px-3 py-2 text-sm text-petrol-ink">{notice}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onSaveDraft}
          disabled={pending}
          className="rounded-tag border border-line px-4 py-2.5 font-data text-sm font-medium text-ink-soft disabled:opacity-50"
        >
          Save draft
        </button>
        <button
          type="button"
          onClick={onPublishOrSubmit}
          disabled={pending}
          className="rounded-tag bg-petrol px-5 py-2.5 font-data text-sm font-semibold text-paper transition-colors hover:bg-petrol-ink disabled:opacity-50"
        >
          {pending ? "Working…" : directPublish ? "Publish now" : "Submit for review"}
        </button>
        <span className="font-data text-xs text-steel">
          {directPublish
            ? "Goes live immediately."
            : "Sent to Sayarat for review before going live."}
        </span>
      </div>
    </div>
  );
}
