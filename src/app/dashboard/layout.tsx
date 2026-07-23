import { SiteHeader } from "@/components/layout/site-header";

/*
  Shared chrome for all dashboards (seller + dealer). The site header gives the
  Sayarat logo (→ home), a link back to the marketplace, and sign out — so users
  are never stranded inside a dashboard.
*/
export default function DashboardGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
    </>
  );
}
