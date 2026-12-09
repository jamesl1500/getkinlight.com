import { LegalPage, Section } from "@/components/legal/legal-page";
import { PLUS_PRICE, PLUS_TRIAL_DAYS } from "@/lib/plans";
import { pageMetadata } from "@/lib/seo";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Terms of Use",
  description:
    "The terms for using Kinlight, including Family Plus subscriptions.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Using Kinlight"
      title="Terms of Use"
      updated="Effective December 8, 2026"
      intro="These terms govern your use of Kinlight. By creating an account or using the service, you agree to them."
    >
      <Section title="Purpose of the service">
        <p>
          Kinlight provides tools for family communication, schedules, care
          records, reminders, and drafts generated with AI. Kinlight is not a
          healthcare provider, emergency service, medical device, or substitute
          for professional advice.
        </p>
      </Section>
      <Section title="Emergencies and medical decisions">
        <p>
          Do not use Kinlight for emergencies. Contact local emergency services
          or a qualified professional when someone may be in danger. Verify
          medications, appointments, AI output, and other important information
          with an authoritative source before acting.
        </p>
      </Section>
      <Section title="Accounts and household access">
        <p>
          You are responsible for your credentials, activity, and invited
          household members. Only upload or share information you have the right
          to manage. Household owners control membership and must transfer
          ownership before deleting an account when required to preserve shared
          records.
        </p>
      </Section>
      <Section title="Family Plus subscriptions">
        <p>
          Family Plus costs ${PLUS_PRICE.monthly} a month or $
          {PLUS_PRICE.yearly} a year, plus any tax shown at checkout. New
          subscribers get a {PLUS_TRIAL_DAYS}-day free trial. A card is
          required, and you are charged when the trial ends unless you cancel
          first. The subscription renews automatically until you cancel. You can
          cancel at any time in Settings under Plan and billing, and you keep
          access until the end of the paid period. Except where the law requires
          it, payments already made are not refunded. We will tell you in
          advance about price changes.
        </p>
      </Section>
      <Section title="Acceptable use">
        <p>You may not use Kinlight to:</p>
        <ul>
          <li>break the law or violate another person’s rights;</li>
          <li>access a household or account without authorization;</li>
          <li>upload malicious code or interfere with service operation;</li>
          <li>harass, exploit, or endanger another person; or</li>
          <li>misrepresent AI output as verified professional advice.</li>
        </ul>
      </Section>
      <Section title="Your content and AI output">
        <p>
          You retain rights in content you provide and grant us permission to
          process it to operate Kinlight. AI output is probabilistic and may be
          incomplete or incorrect. You remain responsible for reviewing drafts
          before saving, sharing, or relying on them.
        </p>
      </Section>
      <Section title="Availability and changes">
        <p>
          We may update, suspend, or discontinue features and may restrict
          accounts that threaten users or the service. Staging and preview
          environments may be reset and should not contain production data.
        </p>
      </Section>
      <Section title="Disclaimers and liability">
        <p>
          Kinlight is provided on an “as available” basis to the extent
          permitted by law. We do not guarantee uninterrupted service or the
          accuracy of user-entered or AI-generated content. Liability is limited
          to the maximum extent permitted by applicable law.
        </p>
      </Section>
      <Section title="Contact and updates">
        <p>
          Questions can be sent to{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. We may update
          these terms and will revise the effective date when changes are made.
        </p>
      </Section>
    </LegalPage>
  );
}
