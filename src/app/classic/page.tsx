import type { Metadata } from "next";
import Classic from "@/classic/Classic";
import { JsonLd } from "@/seo/jsonld";
import { profile } from "@/data";

export const metadata: Metadata = {
  title: "About & projects",
  description: `About ${profile.name}, a student developer and maker from Delhi: PancakeSlicer, custom keyboards, PCBs, macOS apps and more.`,
  alternates: { canonical: "/classic" },
  openGraph: { url: "/classic", title: `About ${profile.name}` },
};

export default function Page() {
  return (
    <>
      <Classic />
      <JsonLd path="/classic" />
    </>
  );
}
