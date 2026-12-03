"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { input, car, shake, setUI, useUI, getUI } from "./state";
import { projectById, zones, profile, GITHUB } from "@/data";
import { HALF } from "./Board";
import { track } from "@/track";

const Experience = dynamic(() => import("./Experience"), { ssr: false });

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function useKeyboard() {
  useEffect(() => {
    const keys = new Set<string>();
    const sync = () => {
      input.ky = (keys.has("w") || keys.has("arrowup") ? 1 : 0) - (keys.has("s") || keys.has("arrowdown") ? 1 : 0);
      input.kx = (keys.has("a") || keys.has("arrowleft") ? 1 : 0) - (keys.has("d") || keys.has("arrowright") ? 1 : 0);
      input.jump = keys.has(" ");
    };
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
      if (!getUI().started && (k === "enter" || k === " " || k.startsWith("arrow") || "wasd".includes(k))) {
        setUI({ started: true });
      }
      if (k === "r") input.reset = true;
      if (k === "enter" && getUI().started) {
        const z = getUI().zone;
        if (z) {
          track("open", { zone: z });
          window.open(projectById(z).links[0].href, "_blank", "noopener");
        }
      }
      keys.add(k);
      sync();
    };
    const up = (e: KeyboardEvent) => {
      keys.delete(e.key.toLowerCase());
      sync();
    };
    const blur = () => {
      keys.clear();
      sync();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, []);
}

function Joystick() {
  const base = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const id = useRef<number | null>(null);
  const R = 46;
  const move = (e: React.PointerEvent) => {
    if (id.current !== e.pointerId || !base.current) return;
    const r = base.current.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > R) {
      dx = (dx / d) * R;
      dy = (dy / d) * R;
    }
    setKnob({ x: dx, y: dy });
    input.jx = -dx / R;
    input.jy = -dy / R;
  };
  const end = () => {
    id.current = null;
    setKnob({ x: 0, y: 0 });
    input.jx = 0;
    input.jy = 0;
  };
  return (
    <div className="touch-controls">
      <div
        ref={base}
        className="joy"
        onPointerDown={(e) => {
          id.current = e.pointerId;
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          move(e);
        }}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <div className="joy-knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
      </div>
      <button
        className="jump"
        aria-label="Jump"
        onPointerDown={() => (input.jump = true)}
        onPointerUp={() => (input.jump = false)}
        onPointerLeave={() => (input.jump = false)}
      >
        ⤒
      </button>
    </div>
  );
}

function Minimap() {
  const dot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      if (dot.current) {
        const x = ((car.pos.x + HALF) / (HALF * 2)) * 100;
        const y = ((car.pos.z + HALF) / (HALF * 2)) * 100;
        dot.current.style.left = `${x}%`;
        dot.current.style.top = `${y}%`;
        dot.current.style.transform = `translate(-50%,-50%) rotate(${-car.heading}rad)`;
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, []);
  const zone = useUI((s) => s.zone);
  return (
    <div className="minimap" aria-hidden>
      {zones.map((z) => (
        <span
          key={z.id}
          className={`mm-zone ${zone === z.id ? "on" : ""}`}
          style={{ left: `${((z.pos[0] + HALF) / (HALF * 2)) * 100}%`, top: `${((z.pos[1] + HALF) / (HALF * 2)) * 100}%` }}
          title={projectById(z.id).title}
        />
      ))}
      <div ref={dot} className="mm-car" />
    </div>
  );
}

function CoinCounter() {
  const coins = useUI((s) => s.coins);
  const total = useUI((s) => s.coinsTotal);
  const done = total > 0 && coins === total;
  return (
    <AnimatePresence>
      {coins > 0 && (
        <motion.div
          className={`coin-pill ${done ? "done" : ""}`}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -20, opacity: 0 }}
        >
          <motion.span key={coins} className="coin-icon" initial={{ scale: 1.8, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 400, damping: 12 }}>
            ◎
          </motion.span>
          {done ? "All DuinoCoin mined!" : `${coins} / ${total} DUCO`}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ZoneCard() {
  const zone = useUI((s) => s.zone);
  const started = useUI((s) => s.started);
  useEffect(() => {
    if (started && zone) track("zone", { id: zone });
  }, [started, zone]);
  const p = zone ? projectById(zone) : null;
  return (
    <AnimatePresence>
      {started && p && (
        <motion.aside
          key={p.id}
          className="zone-card"
          initial={{ y: 40, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 30, opacity: 0, scale: 0.97 }}
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
        >
          <div className="zone-ref">{zones.find((z) => z.id === p.id)?.ref} · {p.kind}</div>
          <h2>
            {p.title}
            {p.role && <span className="role">{p.role}</span>}
          </h2>
          <p>{p.blurb}</p>
          <div className="tags">
            {p.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <div className="links">
            {p.links.map((l, i) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={i === 0 ? "primary" : ""}>
                {l.label} ↗
              </a>
            ))}
            <kbd className="hint-enter">Enter</kbd>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function Intro() {
  const started = useUI((s) => s.started);
  const ready = useUI((s) => s.ready);
  const words = profile.name.split(" ");
  return (
    <AnimatePresence>
      {!started && (
        <motion.div className="intro" exit={{ opacity: 0, transition: { duration: 0.6 } }}>
          <motion.div className="intro-inner" exit={{ y: -40, opacity: 0, transition: { duration: 0.5 } }}>
            <div className="eyebrow">sabhya.me · rev 2026</div>
            <h1 aria-label={profile.name}>
              {words.map((w, wi) => (
                <Fragment key={wi}>{wi > 0 && " "}<span className="intro-word">
                  {w.split("").map((c, i) => (
                    <motion.span
                      key={i}
                      initial={{ y: "110%", opacity: 0, rotate: 8 }}
                      animate={{ y: 0, opacity: 1, rotate: 0 }}
                      transition={{ delay: 0.15 + (wi * 7 + i) * 0.035, type: "spring", stiffness: 260, damping: 18 }}
                    >
                      {c}
                    </motion.span>
                  ))}
                </span></Fragment>
              ))}
            </h1>
            <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
              {profile.tagline}
              <br />
              This site is a circuit board you can drive around. Park next to a part to see what it is.
            </motion.p>
            <motion.div className="intro-actions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.15 }}>
              <button className="btn-start" disabled={!ready} onClick={() => setUI({ started: true })}>
                {ready ? "Start driving" : "Loading the board…"}
              </button>
              <Link href="/classic" className="btn-ghost">
                Just show me the info
              </Link>
            </motion.div>
            <motion.div className="keys" initial={{ opacity: 0 }} animate={{ opacity: 0.8 }} transition={{ delay: 1.4 }}>
              <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> drive</span>
              <span><kbd>Space</kbd> jump</span>
              <span><kbd>R</kbd> reset</span>
              <span><kbd>Enter</kbd> open project</span>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function World() {
  const [gl, setGl] = useState<boolean | null>(null);
  const [touch, setTouch] = useState(false);
  useKeyboard();
  useEffect(() => {
    // ?debug exposes live car state for automated drive tests
    if (new URLSearchParams(window.location.search).has("debug")) Object.assign(window, { __car: car, __shake: shake });
    setGl(hasWebGL());
    setTouch(window.matchMedia("(pointer: coarse)").matches);
  }, []);
  const started = useUI((s) => s.started);
  useEffect(() => {
    if (started) track("start", { touch: window.matchMedia("(pointer: coarse)").matches });
  }, [started]);
  useEffect(() => {
    if (gl === false) track("no_webgl");
  }, [gl]);

  if (gl === false) {
    return (
      <main className="nogl">
        <h1>{profile.name}</h1>
        <p>Your browser can&apos;t draw the 3D board, but everything is on the classic page.</p>
        <Link href="/classic" className="btn-start">Open the classic site</Link>
      </main>
    );
  }

  return (
    <main className="world">
      {gl && <Experience />}
      <header className="hud-top">
        <Link href="/classic" className="brand">
          <span className="dot" /> <span className="brand-full">{profile.name}</span><span className="brand-short">sabhya.me</span>
        </Link>
        <nav>
          <Link href="/classic">Classic<span className="hide-sm"> site</span></Link>
          <a href={GITHUB} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        </nav>
      </header>
      {started && <Minimap />}
      {started && <CoinCounter />}
      <ZoneCard />
      {started && touch && <Joystick />}
      {started && !touch && (
        <div className="hud-hint">
          <kbd>WASD</kbd> drive · <kbd>Space</kbd> jump · <kbd>R</kbd> reset · knock the keycaps over
        </div>
      )}
      <Intro />
    </main>
  );
}
