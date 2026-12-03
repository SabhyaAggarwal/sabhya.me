import type { Metadata } from "next";
import Classic from "@/classic/Classic";

export const metadata: Metadata = { title: "About & work", alternates: { canonical: "/classic" } };

export default function Page() {
  return <Classic />;
}
