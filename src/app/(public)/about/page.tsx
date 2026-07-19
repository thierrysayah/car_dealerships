import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = {
  title: "About",
  description: "About Sayarat, the used-car marketplace for Lebanon.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <PageHeader eyebrow="About" title="Cars, on the record" />
      <div className="space-y-4 text-base leading-relaxed text-ink-soft">
        <p>
          Sayarat is a used-car marketplace built for Lebanon. Buying a used car here often
          means chasing scattered listings and taking the seller&apos;s word for everything. We
          wanted something plainer: the specs that matter — mileage, history, price — laid out
          clearly, with a visible difference between a verified dealer and a private seller.
        </p>
        <p>
          Dealers get a branded storefront and tools to manage inventory. Private sellers pay a
          small fee to list a single car. Buyers browse for free and contact sellers directly by
          WhatsApp or phone. Sayarat does not process the sale, handle payments between buyer and
          seller, or claim any car has been mechanically inspected unless it actually has.
        </p>
        <p className="font-data text-sm text-steel">Beirut · Lebanon</p>
      </div>
    </div>
  );
}
