import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "./globals.css";
import { profile } from "@/data";

const TITLE = `${profile.name}: student developer & hardware maker`;
const DESC = `${profile.name} is a student developer and maker from Delhi, India. Core contributor to PancakeSlicer; designs PCBs and custom keyboards, builds macOS apps and Go tools. Explore the portfolio by driving around a 3D circuit board.`;

export const metadata: Metadata = {
  metadataBase: new URL("https://sabhya.me"),
  title: { default: TITLE, template: `%s · ${profile.name}` },
  description: DESC,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: "https://sabhya.me" }],
  creator: profile.name,
  keywords: [profile.name, "Sabhya", "sabhya.me", "SabhyaAggarwal", "PancakeSlicer", "student developer", "PCB design", "custom keyboard", "Delhi", "Hack Club", "portfolio"],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  openGraph: {
    type: "profile",
    firstName: "Sabhya",
    lastName: "Aggarwal",
    username: profile.handle,
    title: TITLE,
    description: DESC,
    url: "/",
    siteName: profile.name,
    locale: "en_IN",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: `${profile.name}: portfolio on a 3D circuit board` }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: ["/og.png"] },
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/icon-192.png", sizes: "192x192" }], apple: "/apple-touch-icon.png" },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = { themeColor: "#0a0e0c", width: "device-width", initialScale: 1 };

const GA = "G-1VV0PFHCHR";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        {children}
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
        <Script id="ga" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA}');`}
        </Script>
      </body>
    </html>
  );
}
