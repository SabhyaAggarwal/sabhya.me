import type { Metadata } from "next";
import World from "@/world/World";
import { AboutText } from "@/seo/About";
import { JsonLd } from "@/seo/jsonld";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <World />
      <AboutText />
      <JsonLd path="/" />
    </>
  );
}
