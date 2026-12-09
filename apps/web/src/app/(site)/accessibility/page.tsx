import { LegalPage, Section } from "@/components/legal/legal-page";
import { pageMetadata } from "@/lib/seo";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Accessibility statement",
  description:
    "How Kinlight works for people with low vision, screen readers, keyboards, or limited dexterity, and how to report a problem.",
  path: "/accessibility",
});

export default function AccessibilityPage() {
  return (
    <LegalPage
      eyebrow="For everyone"
      title="Accessibility statement"
      updated="Last reviewed December 8, 2026"
      intro="Families include people of every age and ability. We are working to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA. We have not had an independent audit, so there may be problems we have not found."
    >
      <Section title="What you can change">
        <p>The Display button at the top of the page lets you:</p>
        <ul>
          <li>choose standard, large, or largest text;</li>
          <li>switch on high contrast;</li>
          <li>underline every link;</li>
          <li>reduce movement.</li>
        </ul>
        <p>
          Your choices are saved on this device. We also follow your device’s
          reduced motion and increased contrast settings.
        </p>
      </Section>
      <Section title="How we build it">
        <ul>
          <li>
            A typeface designed for low-vision readers (Atkinson Hyperlegible).
          </li>
          <li>Buttons and fields sized to be easy to press.</li>
          <li>
            Keyboard use, with a visible outline and a link to skip to the main
            content.
          </li>
          <li>Headings and labels that screen readers can follow.</li>
          <li>Automated accessibility checks on our public pages.</li>
        </ul>
      </Section>
      <Section title="Tell us about a problem">
        <p>
          Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> and say
          what you were trying to do and what got in the way. If you need
          information in another format, ask us.
        </p>
      </Section>
    </LegalPage>
  );
}
