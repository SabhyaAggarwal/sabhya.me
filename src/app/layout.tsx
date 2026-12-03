import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "./globals.css";
import { profile } from "@/data";

export const metadata: Metadata = {
  metadataBase: new URL("https://sabhya.me"),
  title: { default: `${profile.name} · student, maker`, template: `%s · ${profile.name}` },
  description: profile.short,
  openGraph: { title: profile.name, description: profile.tagline, url: "https://sabhya.me", siteName: "sabhya.me", type: "website" },
  twitter: { card: "summary", title: profile.name, description: profile.tagline },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = { themeColor: "#0a0e0c", width: "device-width", initialScale: 1 };

const GA = "G-1VV0PFHCHR";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: "https://sabhya.me",
    sameAs: ["https://github.com/SabhyaAggarwal"],
    jobTitle: "Student developer",
    address: { "@type": "PostalAddress", addressLocality: "Delhi", addressCountry: "IN" },
    knowsAbout: profile.stack,
  };
  return (
    <html lang="en">
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
        <Script id="ga" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA}');`}
        </Script>
      </body>
    </html>
  );
}
