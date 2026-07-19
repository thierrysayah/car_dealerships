import type { Metadata } from "next";
import { Mail, MessageCircle } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the Sayarat team.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <PageHeader
        eyebrow="Contact"
        title="Get in touch"
        intro="Questions about a dealer plan, a listing, or reporting a problem? Reach us here."
      />

      {ref && (
        <div className="mb-6 rounded-card border border-line bg-surface p-4">
          <p className="eyebrow">Reporting a listing</p>
          <p className="mt-1 text-sm text-ink-soft">
            You&apos;re reporting listing{" "}
            <span className="font-data text-ink">{ref}</span>. Tell us what&apos;s wrong in your
            message and our moderators will review it.
          </p>
        </div>
      )}

      <div className="space-y-3">
        <a
          href="mailto:hello@sayarat.example"
          className="flex items-center gap-3 rounded-card border border-line bg-surface p-4 hover:border-petrol"
        >
          <Mail className="h-5 w-5 text-petrol" aria-hidden />
          <span className="font-data text-sm text-ink">hello@sayarat.example</span>
        </a>
        <a
          href="https://wa.me/9610000000"
          className="flex items-center gap-3 rounded-card border border-line bg-surface p-4 hover:border-petrol"
        >
          <MessageCircle className="h-5 w-5 text-petrol" aria-hidden />
          <span className="font-data text-sm text-ink">Message us on WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
