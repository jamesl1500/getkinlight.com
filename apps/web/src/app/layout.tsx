import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next } from "next/font/google";
import "./globals.scss";

import { ObservabilityProvider } from "@/components/observability/observability-provider";
import { displayPreferencesScript } from "@/lib/display-preferences";
import {
  isProductionDeployment,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";

// Designed by the Braille Institute to keep letter shapes distinct for readers
// with low vision. It is used for headings too.
const font = Atkinson_Hyperlegible_Next({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME}: family care, shared simply`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  // Staging and preview deployments must never be indexed.
  ...(isProductionDeployment()
    ? {}
    : { robots: { index: false, follow: false } }),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={font.variable}
      // The script below sets display attributes before React hydrates.
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: displayPreferencesScript }}
        />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <ObservabilityProvider />
        {children}
      </body>
    </html>
  );
}
