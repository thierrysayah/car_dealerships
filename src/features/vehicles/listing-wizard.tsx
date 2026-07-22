"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  BODY_TYPES,
  CONDITIONS,
  CURRENCIES,
  DRIVETRAINS,
  FUEL_TYPES,
  MILEAGE_UNITS,
  TRANSMISSIONS,
} from "@/types/enums";
import { label } from "@/lib/format";
import { formatMoney, minorToMajor, money, toMinor } from "@/lib/money";
import type { Currency } from "@/types/enums";
import type { Make, Model } from "@/repositories/catalog";
import type { ListingPackage } from "@/repositories/packages";
import { saveListingDraft, modelsForMake } from "./actions";
import { PhotoUploader } from "./photo-uploader";
import type { VehicleImageRecord } from "./image-types";
import { REQUIRED_TO_SUBMIT, type ListingInput } from "./schema";

/*
  Private-seller listing wizard (spec §12). Mobile-friendly multi-step form that
  saves progress to the server after each step, so a seller can leave and resume.
  Photos (step) and payment are added in later stages; this covers vehicle data.
*/

type Values = Record<string, string | number | boolean | undefined>;

const STEPS = ["Vehicle", "Price & usage", "Specs", "History", "Description", "Photos", "Review"] as const;

const REQUIRED_LABELS: Record<string, string> = {
  makeId: "make",
  modelId: "model",
  year: "year",
  priceMinor: "price",
  currency: "currency",
  mileage: "mileage",
  city: "city",
};

const field =
  "w-full rounded-tag border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none focus-visible:border-petrol";

function Field({
  label: lbl,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="eyebrow mb-1.5 block">{lbl}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-steel">{hint}</span>}
    </label>
  );
}

function options(values: readonly string[]) {
  return values.map((v) => (
    <option key={v} value={v}>
      {label(v)}
    </option>
  ));
}

export function ListingWizard({
  listingId,
  initial,
  makes,
  initialModels = [],
  listingPackage,
  initialImages = [],
}: {
  listingId?: string;
  initial?: ListingInput;
  makes: Make[];
  initialModels?: Model[];
  listingPackage?: ListingPackage | null;
  initialImages?: VehicleImageRecord[];
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [id, setId] = useState<string | null>(listingId ?? null);
  const [models, setModels] = useState<Model[]>(initialModels);
  const [values, setValues] = useState<Values>(() => {
    const seed: Values = { currency: "USD", mileageUnit: "km", ...(initial as Values) };
    // Price is edited in major units; store the minor value only on save.
    if (initial?.priceMinor != null && initial.currency) {
      seed.priceMajor = minorToMajor(initial.priceMinor, initial.currency);
      delete seed.priceMinor;
    }
    return seed;
  });
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

  const set = (key: string, value: string | number | boolean | undefined) =>
    setValues((v) => ({ ...v, [key]: value === "" ? undefined : value }));

  async function onMakeChange(makeId: string) {
    set("makeId", makeId);
    set("modelId", undefined);
    setModels(await modelsForMake(makeId));
  }

  // Convert the major-unit price the seller typed into integer minor units.
  function buildPayload(): Values {
    const { priceMajor, ...rest } = values;
    const payload: Values = { ...rest };
    if (priceMajor !== undefined && priceMajor !== "") {
      payload.priceMinor = toMinor(Number(priceMajor), (values.currency as Currency) ?? "USD");
    }
    return payload;
  }

  function persist(next: number | "finish") {
    setError(null);
    setFieldErrors({});
    const payload = buildPayload();
    startTransition(async () => {
      const result = await saveListingDraft(id, payload);
      if (!result.ok) {
        setError(result.error ?? null);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }
      if (result.id) setId(result.id);
      if (next === "finish") {
        router.push("/dashboard/seller/listings");
        router.refresh();
      } else {
        setStep(next);
      }
    });
  }

  // Save, then create a checkout session and hand off to the (mock) provider.
  function startCheckout() {
    setError(null);
    setFieldErrors({});
    startTransition(async () => {
      const result = await saveListingDraft(id, buildPayload());
      if (!result.ok) {
        setError(result.error ?? null);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }
      const vehicleId = result.id ?? id;
      if (!vehicleId) {
        setError("Save your listing before paying.");
        return;
      }
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ vehicleId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not start checkout.");
        return;
      }
      window.location.href = data.checkoutUrl;
    });
  }

  // Which required fields are still missing (client-side gate for the pay button).
  const missingRequired = REQUIRED_TO_SUBMIT.filter((k) => {
    const v = k === "priceMinor" ? values.priceMajor : values[k];
    return v === undefined || v === null || v === "";
  });

  const title = [values.year, makes.find((m) => m.id === values.makeId)?.name]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="mx-auto max-w-2xl">
      {/* Stepper */}
      <ol className="mb-6 flex flex-wrap gap-x-4 gap-y-1">
        {STEPS.map((s, i) => (
          <li
            key={s}
            className={cn(
              "font-data text-xs",
              i === step ? "font-semibold text-petrol" : "text-steel",
            )}
          >
            <span className="tabular-nums">{i + 1}.</span> {s}
          </li>
        ))}
      </ol>

      <div className="rounded-card border border-line bg-surface p-5 sm:p-6">
        {/* Step 1 — Vehicle identity */}
        {step === 0 && (
          <div className="space-y-4">
            <Field label="Make">
              <select
                className={field}
                value={(values.makeId as string) ?? ""}
                onChange={(e) => onMakeChange(e.target.value)}
              >
                <option value="">Select a make</option>
                {makes.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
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
                <option value="">
                  {values.makeId ? "Select a model" : "Choose a make first"}
                </option>
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Year">
                <input
                  type="number"
                  className={field}
                  value={(values.year as number) ?? ""}
                  min={1950}
                  max={2100}
                  onChange={(e) => set("year", e.target.value)}
                />
              </Field>
              <Field label="Trim (optional)">
                <input
                  className={field}
                  value={(values.trim as string) ?? ""}
                  onChange={(e) => set("trim", e.target.value)}
                />
              </Field>
            </div>
          </div>
        )}

        {/* Step 2 — Price & usage */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2">
                <Field label="Price">
                  <input
                    type="number"
                    className={field}
                    placeholder="e.g. 12000"
                    value={(values.priceMajor as number) ?? ""}
                    onChange={(e) => set("priceMajor", e.target.value)}
                  />
                </Field>
              </div>
              <Field label="Currency">
                <select
                  className={field}
                  value={(values.currency as string) ?? "USD"}
                  onChange={(e) => set("currency", e.target.value)}
                >
                  {options(CURRENCIES)}
                </select>
              </Field>
            </div>
            <label className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={Boolean(values.negotiable)}
                onChange={(e) => set("negotiable", e.target.checked)}
              />
              Price is negotiable
            </label>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Mileage">
                <input
                  type="number"
                  className={field}
                  value={(values.mileage as number) ?? ""}
                  onChange={(e) => set("mileage", e.target.value)}
                />
              </Field>
              <Field label="Unit">
                <select
                  className={field}
                  value={(values.mileageUnit as string) ?? "km"}
                  onChange={(e) => set("mileageUnit", e.target.value)}
                >
                  {options(MILEAGE_UNITS)}
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Field label="Transmission">
                <select
                  className={field}
                  value={(values.transmission as string) ?? ""}
                  onChange={(e) => set("transmission", e.target.value)}
                >
                  <option value="">—</option>
                  {options(TRANSMISSIONS)}
                </select>
              </Field>
              <Field label="Fuel">
                <select
                  className={field}
                  value={(values.fuelType as string) ?? ""}
                  onChange={(e) => set("fuelType", e.target.value)}
                >
                  <option value="">—</option>
                  {options(FUEL_TYPES)}
                </select>
              </Field>
              <Field label="Condition">
                <select
                  className={field}
                  value={(values.condition as string) ?? ""}
                  onChange={(e) => set("condition", e.target.value)}
                >
                  <option value="">—</option>
                  {options(CONDITIONS)}
                </select>
              </Field>
            </div>
          </div>
        )}

        {/* Step 3 — Specs */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Body type">
                <select
                  className={field}
                  value={(values.bodyType as string) ?? ""}
                  onChange={(e) => set("bodyType", e.target.value)}
                >
                  <option value="">—</option>
                  {options(BODY_TYPES)}
                </select>
              </Field>
              <Field label="Drivetrain">
                <select
                  className={field}
                  value={(values.drivetrain as string) ?? ""}
                  onChange={(e) => set("drivetrain", e.target.value)}
                >
                  <option value="">—</option>
                  {options(DRIVETRAINS)}
                </select>
              </Field>
              <Field label="Exterior color">
                <input
                  className={field}
                  value={(values.exteriorColor as string) ?? ""}
                  onChange={(e) => set("exteriorColor", e.target.value)}
                />
              </Field>
              <Field label="Interior color">
                <input
                  className={field}
                  value={(values.interiorColor as string) ?? ""}
                  onChange={(e) => set("interiorColor", e.target.value)}
                />
              </Field>
              <Field label="Engine size">
                <input
                  className={field}
                  placeholder="2.0L"
                  value={(values.engineSize as string) ?? ""}
                  onChange={(e) => set("engineSize", e.target.value)}
                />
              </Field>
              <Field label="Cylinders">
                <input
                  type="number"
                  className={field}
                  value={(values.cylinders as number) ?? ""}
                  onChange={(e) => set("cylinders", e.target.value)}
                />
              </Field>
            </div>
          </div>
        )}

        {/* Step 4 — History */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Number of owners">
                <input
                  type="number"
                  className={field}
                  value={(values.numberOfOwners as number) ?? ""}
                  onChange={(e) => set("numberOfOwners", e.target.value)}
                />
              </Field>
              <Field label="Registration location">
                <input
                  className={field}
                  value={(values.registrationLocation as string) ?? ""}
                  onChange={(e) => set("registrationLocation", e.target.value)}
                />
              </Field>
            </div>
            <Field label="Accident history">
              <input
                className={field}
                placeholder="e.g. No accidents"
                value={(values.accidentHistory as string) ?? ""}
                onChange={(e) => set("accidentHistory", e.target.value)}
              />
            </Field>
            <Field label="Service history">
              <input
                className={field}
                placeholder="e.g. Full agency service history"
                value={(values.serviceHistory as string) ?? ""}
                onChange={(e) => set("serviceHistory", e.target.value)}
              />
            </Field>
          </div>
        )}

        {/* Step 5 — Description & location */}
        {step === 4 && (
          <div className="space-y-4">
            <Field label="City">
              <input
                className={field}
                placeholder="Beirut"
                value={(values.city as string) ?? ""}
                onChange={(e) => set("city", e.target.value)}
              />
            </Field>
            <Field label="Description">
              <textarea
                className={cn(field, "min-h-32 resize-y")}
                placeholder="Describe the car's condition, features, and why you're selling."
                value={(values.description as string) ?? ""}
                onChange={(e) => set("description", e.target.value)}
              />
            </Field>
          </div>
        )}

        {/* Step 6 — Photos */}
        {step === 5 && (
          <div>
            {id ? (
              <PhotoUploader vehicleId={id} initialImages={initialImages} />
            ) : (
              <p className="rounded-tag bg-amber/15 px-3 py-2 text-sm text-amber-ink">
                Add the vehicle details on the earlier steps first — then you can
                upload photos.
              </p>
            )}
          </div>
        )}

        {/* Step 7 — Review & payment */}
        {step === 6 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">
                {title || "Your listing"}
              </h2>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 font-data text-sm">
                <Row k="Price" v={values.priceMajor ? `${values.priceMajor} ${values.currency}` : "—"} />
                <Row k="Mileage" v={values.mileage ? `${values.mileage} ${values.mileageUnit}` : "—"} />
                <Row k="Transmission" v={values.transmission ? label(String(values.transmission)) : "—"} />
                <Row k="Fuel" v={values.fuelType ? label(String(values.fuelType)) : "—"} />
                <Row k="City" v={(values.city as string) || "—"} />
                <Row k="Condition" v={values.condition ? label(String(values.condition)) : "—"} />
              </dl>
            </div>

            {listingPackage && (
              <div className="rounded-card border border-line bg-paper p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="eyebrow">{listingPackage.name}</p>
                    <p className="font-data text-2xl font-semibold text-amber-ink">
                      {formatMoney(money(listingPackage.priceMinor, listingPackage.currency))}
                    </p>
                  </div>
                  <p className="text-right font-data text-xs text-steel">
                    {listingPackage.durationDays} days<br />
                    up to {listingPackage.imageLimit} photos
                  </p>
                </div>
              </div>
            )}

            {missingRequired.length > 0 ? (
              <p className="rounded-tag bg-amber/15 px-3 py-2 text-sm text-amber-ink">
                Add {missingRequired.map((m) => REQUIRED_LABELS[m]).join(", ")} before
                paying. You can still save a draft.
              </p>
            ) : (
              <button
                type="button"
                onClick={startCheckout}
                disabled={pending}
                className="w-full rounded-tag bg-amber px-5 py-3 font-data text-sm font-semibold text-amber-ink transition-colors hover:bg-orange-strong disabled:opacity-50"
              >
                {pending
                  ? "Starting checkout…"
                  : `Pay ${listingPackage ? formatMoney(money(listingPackage.priceMinor, listingPackage.currency)) : ""} & submit for review`}
              </button>
            )}
          </div>
        )}

        {(error || Object.keys(fieldErrors).length > 0) && (
          <p className="mt-4 rounded-tag bg-danger-tint px-3 py-2 text-sm text-danger">
            {error ??
              `Please check: ${Object.keys(fieldErrors)
                .map((k) => REQUIRED_LABELS[k] ?? k)
                .join(", ")}.`}
          </p>
        )}

        {/* Nav */}
        <div className="mt-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0 || pending}
            className="rounded-tag border border-line px-4 py-2.5 font-data text-sm font-medium text-ink-soft disabled:opacity-40"
          >
            Back
          </button>
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => persist(step + 1)}
              disabled={pending}
              className="rounded-tag bg-petrol px-5 py-2.5 font-data text-sm font-semibold text-paper transition-colors hover:bg-petrol-ink disabled:opacity-50"
            >
              {pending ? "Saving…" : "Save & continue"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => persist("finish")}
              disabled={pending}
              className="rounded-tag bg-petrol px-5 py-2.5 font-data text-sm font-semibold text-paper transition-colors hover:bg-petrol-ink disabled:opacity-50"
            >
              {pending ? "Saving…" : "Save & finish"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <>
      <dt className="text-steel">{k}</dt>
      <dd className="text-ink">{v}</dd>
    </>
  );
}
