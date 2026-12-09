import { LegalPage, Section } from "@/components/legal/legal-page";
import { PrivacyChoicesButton } from "@/components/site/consent-banner";
import { pageMetadata } from "@/lib/seo";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Cookie Policy",
  description:
    "The small amount of browser storage Kinlight uses, and how to change your choices.",
  path: "/cookies",
});

export default function CookiePolicyPage() {
  return (
    <LegalPage
      eyebrow="Device storage"
      title="Cookie Policy"
      updated="Effective December 8, 2026"
      intro="Kinlight uses a small amount of browser storage to keep accounts secure, remember your preferences, and honor your choices."
    >
      <Section title="Necessary storage">
        <p>
          Authentication cookies and local storage keep you signed in, protect
          account requests, and remember settings such as text size and
          contrast.
        </p>
      </Section>
      <Section title="Campaign labels">
        <p>
          If you arrive from an advert or a shared link that carries campaign
          labels, we keep those labels until you close the tab. If you then ask
          for our checklist or create an account, they are saved with that
          request so we know which campaigns help families find us. We do not
          use advertising cookies or tracking pixels.
        </p>
      </Section>
      <Section title="Optional analytics">
        <p>
          Anonymous analytics and crash reports are off unless you say yes. If
          you allow them, our analytics tool stores an anonymous identifier in
          your browser. You can change your answer here at any time:{" "}
          <PrivacyChoicesButton />.
        </p>
      </Section>
      <Section title="Managing storage">
        <p>
          You can clear cookies and local storage through your browser or
          device. Clearing necessary storage signs you out and resets your
          preferences. For questions, contact{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
      </Section>
    </LegalPage>
  );
}
