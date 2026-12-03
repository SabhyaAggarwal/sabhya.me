import { profile, projects, more, GITHUB } from "@/data";

export const SITE = "https://sabhya.me";
const PERSON = `${SITE}/#person`;

// One linked graph: the site, the page, and the person it's about.
// This is what lets Google tie "Sabhya Aggarwal" to this site and these profiles.
export function graph(path: "/" | "/classic") {
  const url = path === "/" ? `${SITE}/` : `${SITE}${path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": PERSON,
        name: profile.name,
        givenName: "Sabhya",
        familyName: "Aggarwal",
        alternateName: [profile.handle, "Sabhya"],
        url: `${SITE}/`,
        image: profile.avatar,
        description: profile.short,
        jobTitle: "Student developer and hardware maker",
        homeLocation: { "@type": "Place", name: profile.location },
        address: { "@type": "PostalAddress", addressLocality: "Delhi", addressCountry: "IN" },
        nationality: { "@type": "Country", name: "India" },
        knowsAbout: [...profile.stack, "PCB design", "3D printing", "Non-planar slicing", "Mechanical keyboards"],
        sameAs: profile.sameAs,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE}/#website`,
        url: `${SITE}/`,
        name: profile.name,
        alternateName: ["sabhya.me", "Sabhya Aggarwal's website"],
        inLanguage: "en",
        publisher: { "@id": PERSON },
        author: { "@id": PERSON },
      },
      {
        "@type": "ProfilePage",
        "@id": `${url}#page`,
        url,
        name: path === "/" ? `${profile.name}: portfolio` : `About ${profile.name}`,
        isPartOf: { "@id": `${SITE}/#website` },
        about: { "@id": PERSON },
        mainEntity: { "@id": PERSON },
        inLanguage: "en",
      },
      {
        "@type": "ItemList",
        name: `Projects by ${profile.name}`,
        itemListElement: [
          ...projects.filter((p) => p.id !== "contact").map((p) => ({ title: p.title, blurb: p.blurb, href: p.links[0]?.href ?? GITHUB })),
          ...more.map((m) => ({ title: m.title, blurb: m.blurb, href: m.href })),
        ].map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: { "@type": "CreativeWork", name: p.title, description: p.blurb, url: p.href, creator: { "@id": PERSON } },
        })),
      },
    ],
  };
}

export function JsonLd({ path }: { path: "/" | "/classic" }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph(path)) }} />;
}
