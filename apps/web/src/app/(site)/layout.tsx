import { ConsentBanner } from "@/components/site/consent-banner";
import { FunnelTracker } from "@/components/site/funnel-tracker";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter />
      <ConsentBanner />
      <FunnelTracker />
    </>
  );
}
