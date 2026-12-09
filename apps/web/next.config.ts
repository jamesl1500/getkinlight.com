import type { NextConfig } from "next";

const isProduction = process.env.NODE_ENV === "production";
// Vercel always serves over HTTPS. Elsewhere (CI, local preview) a production
// build runs on plain http://127.0.0.1, where Safari would otherwise upgrade
// every asset request to HTTPS and load the page without styles or scripts.
const isHttpsDeployment = process.env.VERCEL === "1";

function origin(value: string | undefined) {
  try {
    return value ? new URL(value).origin : null;
  } catch {
    return null;
  }
}

// Browsers may only talk to these places. Payments and email happen on the
// server, and Stripe Checkout is a full-page redirect, so neither appears here.
const supabase = origin(process.env.NEXT_PUBLIC_SUPABASE_URL);
const posthog = origin(
  process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com",
);
const posthogAssets = posthog
  ?.replace("://us.i.", "://us-assets.i.")
  .replace("://eu.i.", "://eu-assets.i.");
const connect = [
  "'self'",
  supabase,
  supabase?.replace(/^http/, "ws"),
  posthog,
  posthogAssets,
  "https://*.ingest.sentry.io",
  "https://*.ingest.us.sentry.io",
  "https://*.ingest.de.sentry.io",
].filter(Boolean);

const contentSecurityPolicy = [
  "default-src 'self'",
  // Next.js and the display-preferences script are inline. 'unsafe-eval' is
  // needed only by the development server.
  `script-src 'self' 'unsafe-inline'${isProduction ? "" : " 'unsafe-eval'"} ${posthogAssets ?? ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabase ?? ""}`,
  "font-src 'self' data:",
  `connect-src ${connect.join(" ")}`,
  "media-src 'self' blob:",
  "worker-src 'self' blob:",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isHttpsDeployment ? ["upgrade-insecure-requests"] : []),
].join("; ");

const nextConfig: NextConfig = {
  reactCompiler: true,
  transpilePackages: ["@getkinlight.com/shared"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), geolocation=(), microphone=(self), payment=(), usb=(), interest-cohort=()",
          },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
        ],
      },
      ...(isProduction
        ? [
            {
              source: "/:path*",
              headers: [
                {
                  key: "Strict-Transport-Security",
                  value: "max-age=63072000; includeSubDomains",
                },
              ],
            },
          ]
        : []),
    ];
  },
};

export default nextConfig;
