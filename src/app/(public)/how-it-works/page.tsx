import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = {
  title: "How it works",
  description: "How buying and selling used cars works on Sayarat.",
};

const BUYERS = [
  { title: "Browse and filter", body: "Search by make, price, mileage and city. Every listing shows the specs up front." },
  { title: "Check the details", body: "Read the full spec sheet, seller type, and whether the dealer is verified." },
  { title: "Contact directly", body: "Message the seller on WhatsApp or call them. No account needed to enquire." },
];

const SELLERS = [
  { title: "List your car", body: "Add photos and details in a short guided form." },
  { title: "Pay and submit", body: "Pay the listing fee. Your listing goes to review before it appears publicly." },
  { title: "Handle enquiries", body: "Buyers reach you directly. Mark the car reserved or sold when you're done." },
];

function Track({ label, steps }: { label: string; steps: { title: string; body: string }[] }) {
  return (
    <div>
      <h2 className="eyebrow mb-4">{label}</h2>
      <ol className="space-y-4">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-4 rounded-card border border-line bg-surface p-4">
            <span className="font-data text-xl font-semibold text-amber-ink">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <h3 className="font-display text-lg font-semibold text-ink">{s.title}</h3>
              <p className="text-sm text-steel">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageHeader
        eyebrow="Guide"
        title="How Sayarat works"
        intro="A straightforward marketplace: sellers list, buyers browse, and you talk directly. Sayarat does not process the sale itself."
      />
      <div className="grid gap-10 md:grid-cols-2">
        <Track label="For buyers" steps={BUYERS} />
        <Track label="For sellers" steps={SELLERS} />
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/cars" className="rounded-tag bg-petrol px-4 py-2.5 font-data text-sm font-semibold text-paper hover:bg-petrol-ink">
          Browse cars
        </Link>
        <Link href="/sell-my-car" className="rounded-tag bg-amber px-4 py-2.5 font-data text-sm font-semibold text-ink hover:brightness-95">
          Sell my car
        </Link>
      </div>
    </div>
  );
}
