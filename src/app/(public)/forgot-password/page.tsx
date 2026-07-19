import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <PageHeader
        eyebrow="Account"
        title="Reset your password"
        intro="The quickest way back in is a one-time sign-in link."
      />
      <Link
        href="/login"
        className="inline-block rounded-tag bg-petrol px-4 py-2.5 font-data text-sm font-semibold text-paper hover:bg-petrol-ink"
      >
        Go to sign in
      </Link>
      <p className="mt-3 text-sm text-steel">
        On the sign-in page, choose “Email me a sign-in link”.
      </p>
    </div>
  );
}
