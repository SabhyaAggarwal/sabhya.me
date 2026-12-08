"use client";
import Link from "next/link";
import { Fragment, useEffect, useRef } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import { profile, projects, more, hosted, domains, GITHUB, type Project } from "@/data";

const rise: Variants = {
  hidden: { opacity: 0, y: 40 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, type: "spring", stiffness: 120, damping: 20 },
  }),
};

function Spotlight() {
  const x = useMotionValue(-1000);
  const y = useMotionValue(-1000);
  const sx = useSpring(x, { stiffness: 200, damping: 30 });
  const sy = useSpring(y, { stiffness: 200, damping: 30 });
  useEffect(() => {
    const f = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener("pointermove", f);
    return () => window.removeEventListener("pointermove", f);
  }, [x, y]);
  return <motion.div className="spotlight" style={{ left: sx, top: sy }} aria-hidden />;
}

// PCB traces that draw themselves in behind the hero.
const TRACE_PATHS = [
  "M-20 120 H180 L240 180 H520 L560 140 H900",
  "M-20 200 H120 L200 280 H420 L470 330 H760 L820 270 H1300",
  "M1300 90 H1040 L980 150 H700 L640 90 H600",
  "M1300 380 H1100 L1040 440 H860 L800 500 H520",
  "M-20 460 H260 L320 400 H500",
  "M300 620 V540 L360 480 H640 L700 540 H1300",
];
const PADS: [number, number][] = [
  [900, 140], [1300, 270], [600, 90], [520, 500], [500, 400], [1300, 540], [180, 120], [760, 330],
];

function Traces() {
  const reduce = useReducedMotion();
  return (
    <svg className="hero-traces" viewBox="0 0 1280 620" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {TRACE_PATHS.map((d, i) => (
        <motion.path
          key={i}
          d={d}
          initial={{ pathLength: reduce ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.2, delay: 0.3 + i * 0.18, ease: [0.65, 0, 0.35, 1] }}
        />
      ))}
      {PADS.map(([cx, cy], i) => (
        <motion.circle
          key={i}
          cx={cx}
          cy={cy}
          r={7}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 1.6 + i * 0.08, type: "spring" }}
        />
      ))}
      {[0, 1, 2].map((i) => (
        <motion.circle
          key={`p${i}`}
          r={4}
          className="pulse"
          initial={{ offsetDistance: "0%" }}
          animate={{ offsetDistance: "100%" }}
          transition={{ duration: 3.5 + i, delay: 2.5 + i * 0.7, repeat: Infinity, ease: "linear" }}
          style={{ offsetPath: `path("${TRACE_PATHS[i * 2]}")` } as React.CSSProperties}
        />
      ))}
    </svg>
  );
}

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const words = profile.name.split(" ");
  return (
    <section ref={ref} className="hero">
      <Traces />
      <motion.div className="hero-inner" style={{ y, opacity: fade }}>
        <motion.div className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
          <span className="status-dot" /> {profile.location}
        </motion.div>
        <h1 className="mega" aria-label={profile.name}>
          {words.map((w, wi) => (
            <Fragment key={wi}>{wi > 0 && " "}<span className="word">
              {w.split("").map((c, i) => (
                <motion.span
                  key={i}
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.2 + (wi * 6 + i) * 0.04, type: "spring", stiffness: 200, damping: 20 }}
                >
                  {c}
                </motion.span>
              ))}
            </span></Fragment>
          ))}
        </h1>
        <motion.p className="lede" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
          {profile.short}
        </motion.p>
        <motion.div className="hero-cta" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.05 }}>
          <Link href="/" className="btn-start">Drive the 3D board →</Link>
          <a href={GITHUB} className="btn-ghost" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        </motion.div>
      </motion.div>
      <motion.div className="scroll-cue" animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.8 }} aria-hidden>
        scroll
      </motion.div>
    </section>
  );
}

function Marquee() {
  const items = [...profile.stack, ...profile.stack];
  return (
    <div className="marquee" aria-label="Tools I use">
      <div className="marquee-track">
        {items.map((s, i) => (
          <span key={i}>
            {s} <i>✦</i>
          </span>
        ))}
      </div>
    </div>
  );
}

function Tilt({ children, className }: { children: React.ReactNode; className?: string }) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 250, damping: 20 });
  const sry = useSpring(ry, { stiffness: 250, damping: 20 });
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const bg = useTransform([gx, gy], ([x, y]) => `radial-gradient(400px circle at ${x}% ${y}%, rgba(255,95,162,.14), transparent 60%)`);
  return (
    <motion.div
      className={className}
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 900 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        ry.set((px - 0.5) * 8);
        rx.set(-(py - 0.5) * 8);
        gx.set(px * 100);
        gy.set(py * 100);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
    >
      <motion.div className="glow" style={{ background: bg }} aria-hidden />
      {children}
    </motion.div>
  );
}

function ProjectCard({ p, i }: { p: Project; i: number }) {
  return (
    <motion.article variants={rise} custom={i % 3} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }}>
      <Tilt className={`card card-${p.kind}`}>
        <div className="card-kind">{p.kind}</div>
        <h3>{p.title}</h3>
        {p.role && <div className="role">{p.role}</div>}
        <p>{p.blurb}</p>
        <div className="tags">
          {p.tags.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <div className="links">
          {p.links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
              {l.label} ↗
            </a>
          ))}
        </div>
      </Tilt>
    </motion.article>
  );
}

function Featured() {
  const p = projects.find((x) => x.featured)!;
  return (
    <motion.section className="featured" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
      <div className="featured-copy">
        <div className="section-label">Featured · {p.role}</div>
        <h2>{p.title}</h2>
        <p>{p.blurb}</p>
        <div className="tags">
          {p.tags.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <div className="links">
          {p.links.map((l, i) => (
            <a key={l.href} href={l.href} className={i === 0 ? "btn-start" : "btn-ghost"} target="_blank" rel="noopener noreferrer">
              {l.label} ↗
            </a>
          ))}
        </div>
      </div>
      <motion.div className="stack-art" aria-hidden initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.div
            key={i}
            className="pancake"
            variants={{
              hidden: { y: -260, opacity: 0, rotateX: 64 },
              show: {
                y: 0,
                opacity: 1,
                rotateX: 64,
                transition: { delay: 0.2 + (4 - i) * 0.12, type: "spring", stiffness: 160, damping: 14 },
              },
            }}
            style={{ bottom: 40 + (4 - i) * 26, zIndex: 10 - i }}
          />
        ))}
        <motion.div
          className="nozzle"
          animate={{ x: [-70, 70, -70], y: [0, -10, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
    </motion.section>
  );
}

export default function Classic() {
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const rest = projects.filter((p) => !p.featured && p.id !== "contact");
  return (
    <div className="classic">
      <motion.div className="progress" style={{ scaleX: bar }} />
      <Spotlight />
      <header className="classic-nav">
        <Link href="/" className="brand">
          <span className="dot" /> sabhya.me
        </Link>
        <nav>
          <a href="#about">About</a>
          <a href="#work">Work</a>
          <a href="#contact">Contact</a>
          <Link href="/" className="pill">3D ↗</Link>
        </nav>
      </header>

      <Hero />
      <Marquee />

      <section id="about" className="about">
        <motion.div className="section-label" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
          About
        </motion.div>
        <div className="about-grid">
          {profile.about.map((para, i) => (
            <motion.p key={i} variants={rise} custom={i} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }}>
              {para}
            </motion.p>
          ))}
        </div>
      </section>

      <section id="work" className="work">
        <motion.div className="section-label" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
          Projects
        </motion.div>
        <Featured />
        <div className="grid">
          {rest.map((p, i) => (
            <ProjectCard key={p.id} p={p} i={i} />
          ))}
        </div>
      </section>

      <section className="more">
        <motion.div className="section-label" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
          More things I've made
        </motion.div>
        <ul>
          {more.map((m, i) => (
            <motion.li key={m.title} variants={rise} custom={i % 4} initial="hidden" whileInView="show" viewport={{ once: true }}>
              <a href={m.href} target="_blank" rel="noopener noreferrer">
                <span className="more-tag">{m.tag}</span>
                <span className="more-title">{m.title}</span>
                <span className="more-blurb">{m.blurb}</span>
                <span className="arrow">↗</span>
              </a>
            </motion.li>
          ))}
        </ul>
      </section>

      <section className="more">
        <motion.div className="section-label" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
          Web projects on this site
        </motion.div>
        <ul>
          {hosted.map((h, i) => (
            <motion.li key={h.path} variants={rise} custom={i % 4} initial="hidden" whileInView="show" viewport={{ once: true }}>
              <a href={h.path}>
                <span className="more-tag">Web</span>
                <span className="more-title">{h.title}</span>
                <span className="more-blurb">{h.blurb}</span>
                <span className="arrow">→</span>
              </a>
            </motion.li>
          ))}
        </ul>
      </section>

      <section className="more">
        <motion.div className="section-label" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
          My other domains
        </motion.div>
        <ul>
          {domains.map((d, i) => (
            <motion.li key={d.href} variants={rise} custom={i % 4} initial="hidden" whileInView="show" viewport={{ once: true }}>
              <a href={d.href}>
                <span className="more-tag">Site</span>
                <span className="more-title">{d.title}</span>
                <span className="more-blurb">{d.blurb}</span>
                <span className="arrow">↗</span>
              </a>
            </motion.li>
          ))}
        </ul>
      </section>

      <section id="contact" className="contact">
        <motion.div className="section-label" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
          Contact
        </motion.div>
        <motion.a
          href={GITHUB}
          target="_blank"
          rel="noopener noreferrer"
          className="big-link"
          variants={rise}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          Say hi on GitHub <span>↗</span>
        </motion.a>
        <p className="muted">github.com/{profile.handle} · {profile.location}</p>
      </section>

      <footer className="classic-foot">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <a href="https://github.com/SabhyaAggarwal/sabhya.me">Source on GitHub</a>
      </footer>
    </div>
  );
}
