import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="nogl">
      <div className="eyebrow">404 · open circuit</div>
      <h1>No trace here.</h1>
      <p>That page isn&apos;t routed to anything.</p>
      <Link href="/" className="btn-start">Back to the board</Link>
    </main>
  );
}
