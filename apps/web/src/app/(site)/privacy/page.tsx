import { LegalPage, Section } from "@/components/legal/legal-page";
import { pageMetadata } from "@/lib/seo";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Privacy Notice",
  description:
    "What Kinlight collects, why, who processes it, and the choices you have.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Your information"
      title="Privacy Notice"
      updated="Effective December 8, 2026"
      intro="Kinlight is a private coordination space for families and caregivers. This notice explains what we collect, why we use it, and the choices available to you."
    >
      <Section title="Information you provide">
        <p>
          We process account and profile details, household membership,
          invitations, care recipient details, schedules, notes, check-ins,
          messages, and files you choose to submit. This information may be
          sensitive, so only add information you are authorized to share.
        </p>
      </Section>
      <Section title="How we use information">
        <p>
          We use information to authenticate accounts, provide household
          collaboration, deliver reminders and notifications, take payments,
          prevent abuse, support account deletion, and maintain service
          reliability.
        </p>
      </Section>
      <Section title="AI features">
        <p>
          When you use Kinlight AI, the information needed for that request is
          sent to our AI service provider, Anthropic, to generate the requested
          draft or summary. With Family Plus, a daily brief is requested when
          you open your dashboard. We keep a count of AI requests for your plan
          limit. AI output may be inaccurate and should be reviewed. Kinlight
          does not use AI to diagnose, prescribe, or make automated decisions
          about access to the service.
        </p>
      </Section>
      <Section title="Payments">
        <p>
          Stripe processes Family Plus payments. Your card details go directly
          to Stripe and are not stored by Kinlight. We keep your Stripe customer
          and subscription identifiers, plan, and renewal dates.
        </p>
      </Section>
      <Section title="Emails you sign up for">
        <p>
          If you ask for our free checklist or follow-up tips, we store your
          email address, the page you signed up from, any campaign labels in
          that page’s address, and when you confirmed. Resend delivers these
          emails. You can unsubscribe from any of them with one click. Messages
          sent through our contact form are emailed to our support inbox.
        </p>
      </Section>
      <Section title="Analytics and crash reporting">
        <p>
          Product analytics and technical crash reports are optional and off by
          default. If you allow them, we send a small set of events, such as
          which public page was visited and which button was used, or scrubbed
          error details, without care content, request bodies, access tokens,
          screen recordings, or your identity. You can change this choice at any
          time with “Privacy choices” at the bottom of our pages, or in
          Settings.
        </p>
      </Section>
      <Section title="Service providers and disclosure">
        <p>
          We use providers for hosting (Vercel), authentication and database
          (Supabase), payments (Stripe), email (Resend), AI processing
          (Anthropic), notifications, analytics (PostHog), and error reporting
          (Sentry). They process information on our behalf under their
          applicable terms. We may also disclose information when required by
          law or to protect users and the service. We do not sell personal
          information.
        </p>
      </Section>
      <Section title="Retention, security, and deletion">
        <p>
          We retain information while your account or household needs it and as
          required for security, tax, or legal obligations. We use access
          controls, encryption in transit, and row-level authorization, but no
          online service can guarantee absolute security. You can delete your
          account in Settings. Shared household records may be preserved under
          another owner so they are not removed from other members.
        </p>
      </Section>
      <Section title="Your choices">
        <ul>
          <li>Update your profile, household, and notification preferences.</li>
          <li>Turn optional analytics and crash reporting off.</li>
          <li>Unsubscribe from emails.</li>
          <li>Remove care records you are authorized to manage.</li>
          <li>Delete your account, subject to household ownership transfer.</li>
        </ul>
      </Section>
      <Section title="Children and changes">
        <p>
          Kinlight accounts are not directed to children under 13. Adults may
          manage care information about family members when authorized. We may
          update this notice as the service changes and will revise the
          effective date when we do.
        </p>
      </Section>
      <Section title="Contact">
        <p>
          Privacy questions and requests can be sent to{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
      </Section>
    </LegalPage>
  );
}
