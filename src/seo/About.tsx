import Link from "next/link";
import { profile, projects, more, hosted, domains } from "@/data";

// Plain-HTML version of everything on the 3D board, for search engines and
// screen readers. The canvas itself has no text a crawler can read.
export function AboutText() {
  return (
    <article className="sr-only">
      <h2>About {profile.name}</h2>
      <p>
        {profile.name} is a student developer and hardware maker from {profile.location}. {profile.tagline}
      </p>
      {profile.about.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      <h2>Projects</h2>
      <ul>
        {projects
          .filter((p) => p.id !== "contact")
          .map((p) => (
            <li key={p.id}>
              <h3>{p.title}</h3>
              {p.role && <p>{p.role}</p>}
              <p>{p.blurb}</p>
              {p.links.map((l) => (
                <a key={l.href} href={l.href}>
                  {l.label}
                </a>
              ))}
            </li>
          ))}
        {more.map((m) => (
          <li key={m.title}>
            <a href={m.href}>{m.title}</a>: {m.blurb}
          </li>
        ))}
      </ul>
      <h2>Web projects on this site</h2>
      <ul>
        {hosted.map((h) => (
          <li key={h.path}>
            <a href={h.path}>{h.title}</a>: {h.blurb}
          </li>
        ))}
      </ul>
      <h2>Other domains</h2>
      <ul>
        {domains.map((d) => (
          <li key={d.href}>
            <a href={d.href}>{d.title}</a>: {d.blurb}
          </li>
        ))}
      </ul>
      <p>
        Tools: {profile.stack.join(", ")}. Read it all on the <Link href="/classic">classic page</Link> or find{" "}
        {profile.name} on <a href={profile.sameAs[0]}>GitHub</a>.
      </p>
    </article>
  );
}
