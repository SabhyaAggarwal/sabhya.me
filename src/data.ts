// Single source of truth for everything the site says about Sabhya.
// Both the 3D world (/) and the classic page (/classic) read from here.

export const GITHUB = "https://github.com/SabhyaAggarwal";

export const profile = {
  name: "Sabhya Aggarwal",
  handle: "SabhyaAggarwal",
  location: "Delhi, India",
  // Other places that are me. Add LinkedIn, X, Instagram, etc. here: search engines use
  // this list (JSON-LD sameAs) to tie them all to the same person.
  sameAs: [
    "https://github.com/SabhyaAggarwal",
    "https://sabhyaaggarwal.github.io/",
  ],
  avatar: "https://avatars.githubusercontent.com/SabhyaAggarwal?s=460",
  tagline: "Student. Maker. I design PCBs, build slicers and ship tools.",
  short:
    "I blend software and hardware: custom keyboards and RP2040 boards on one side, a non-planar 3D-printer slicer, macOS apps and Go services on the other.",
  about: [
    "I'm a student from Delhi who can't decide between hardware and software, so I do both. Most weeks that means routing a PCB in KiCad, then going back to a TypeScript or Go codebase.",
    "I'm a core contributor to PancakeSlicer, a self-hostable non-planar slicer built on the OrcaSlicer engine. I've also designed a stack of my own boards: a steno/QWERTY keyboard, a macropad, a DuinoCoin miner and an RP2040 dev board that looks cheap on purpose.",
    "I hang out in the Hack Club community, contribute to its YSWS catalog, and run bots that keep support channels sane. And yes, I use Arch, btw.",
  ],
  stack: [
    "C++", "TypeScript", "Python", "Go", "Swift", "React", "Docker",
    "KiCad", "Onshape", "Fusion", "QMK", "RP2040", "Arch Linux",
  ],
};

export type Link = { label: string; href: string };

export type Project = {
  id: string;
  title: string;
  role?: string;
  kind: "software" | "hardware" | "community";
  blurb: string;
  tags: string[];
  links: Link[];
  featured?: boolean;
};

export const projects: Project[] = [
  {
    id: "pancake",
    title: "PancakeSlicer",
    role: "Core contributor",
    kind: "software",
    featured: true,
    blurb:
      "A self-hostable, non-planar 3D-printer slicer with a native web UI, built on the OrcaSlicer C++ engine. Runs as one Docker container or a desktop app and sends straight to Bambu, Klipper, OctoPrint and PrusaLink.",
    tags: ["C++", "TypeScript", "Docker", "Non-planar"],
    links: [
      { label: "pancake.cooking", href: "https://pancake.cooking/" },
      { label: "GitHub", href: "https://github.com/ZimengXiong/PancakeSlicer" },
    ],
  },
  {
    id: "gritloom",
    title: "GritLoom",
    kind: "software",
    blurb:
      "An open-source activity tracker for people building with AI. A tiny local Go agent turns editor, test and git signals into honest engaged-time sessions, with tamper-evident evidence bundles for reviewers.",
    tags: ["Go", "SQLite", "React", "Privacy"],
    links: [{ label: "GitHub", href: `${GITHUB}/gritloom` }],
  },
  {
    id: "spacesweep",
    title: "SpaceSweep",
    kind: "software",
    blurb:
      "A native SwiftUI storage cleaner for macOS. It finds Xcode junk, package caches, build folders and forgotten downloads, with last-opened dates and risk labels. No Electron, no telemetry.",
    tags: ["Swift", "SwiftUI", "macOS"],
    links: [{ label: "GitHub", href: `${GITHUB}/SpaceSweep` }],
  },
  {
    id: "hackpack",
    title: "Hack Pack, reverse engineered",
    kind: "hardware",
    blurb:
      "Independent docs for every CrunchLabs Hack Pack box: compile-checked code, reconstructed CAD, full BOMs and source-checked wiring, detailed enough to build each box without a kit.",
    tags: ["C++", "CAD", "Arduino", "Docs"],
    links: [{ label: "GitHub", href: `${GITHUB}/hackpack-reverse-engineered-public` }],
  },
  {
    id: "keyboards",
    title: "Keyboards & macropads",
    kind: "hardware",
    blurb:
      "Polyglot, a keyboard that flips between stenography and QWERTY; a Number Pad on a XIAO RP2040; and SabhyaPad, a six-key QMK macropad. All designed in KiCad and Onshape.",
    tags: ["KiCad", "QMK", "RP2040", "Onshape"],
    links: [
      { label: "Polyglot", href: `${GITHUB}/Polyglot-Keyboard` },
      { label: "Number Pad", href: `${GITHUB}/Number-Pad` },
      { label: "SabhyaPad", href: `${GITHUB}/SabhyaPad` },
    ],
  },
  {
    id: "duinominer",
    title: "DuinoMiner",
    kind: "hardware",
    blurb:
      "A PCB that mines DuinoCoin with three Raspberry Pi Picos, a Wemos D1 mini for Wi-Fi and an OLED that walks you through setup. Not worth much, a lot of fun.",
    tags: ["PCB", "RP2040", "ESP8266"],
    links: [{ label: "GitHub", href: `${GITHUB}/DuinoMiner` }],
  },
  {
    id: "terminal",
    title: "AnyClaude & tools",
    kind: "software",
    blurb:
      "AnyClaude points Claude Code at your own AI gateway. Plus Flick-Fetch (a yt-dlp video downloader for the boot.dev hackathon) and a Manim generator that turns plain English into math animations.",
    tags: ["Shell", "Python", "Flask"],
    links: [
      { label: "AnyClaude", href: `${GITHUB}/AnyClaude` },
      { label: "Flick-Fetch", href: `${GITHUB}/boot.dev-Hackathon-Entry` },
      { label: "Manim AI", href: `${GITHUB}/Manim-AI-Code-Generator` },
    ],
  },
  {
    id: "contact",
    title: "Say hi",
    kind: "community",
    blurb:
      "Everything I build ends up on GitHub. Open an issue, star something, or come find me in the Hack Club Slack.",
    tags: ["GitHub", "Hack Club"],
    links: [{ label: "github.com/SabhyaAggarwal", href: GITHUB }],
  },
];

// Smaller builds for the classic page's "more" grid.
export const more: { title: string; blurb: string; href: string; tag: string }[] = [
  { title: "SabhyaBoard", blurb: "A custom RP2040 dev board designed to look like a cheap knock-off.", href: `${GITHUB}/SabhyaBoard`, tag: "PCB" },
  { title: "Tamagotchi", blurb: "A caseless virtual pet you use as the bare PCB.", href: `${GITHUB}/Tamagotchi`, tag: "PCB" },
  { title: "USB-C Hub", blurb: "One USB-C upstream, two USB-C downstream ports.", href: `${GITHUB}/SABHYA_USB_HUB`, tag: "PCB" },
  { title: "Pathfinder", blurb: "Three switches, RGB logic and a rainbow when you press them all.", href: `${GITHUB}/Pathfinder`, tag: "PCB" },
  { title: "YSWS Catalog", blurb: "Contributor to Hack Club's You Ship, We Ship catalog.", href: "https://github.com/hackclub/YSWS-Catalog", tag: "Community" },
  { title: "Multiplayer Chess", blurb: "Real-time chess in the browser.", href: `${GITHUB}/Multiplayer-Chess`, tag: "Web" },
];

// Where each project lives on the 3D board (x, z in metres).
export const zones: { id: string; pos: [number, number]; radius: number; ref: string }[] = [
  { id: "contact", pos: [-9, 6], radius: 5, ref: "J1" },
  { id: "pancake", pos: [0, -34], radius: 10, ref: "U1" },
  { id: "keyboards", pos: [-30, -12], radius: 10, ref: "SW1" },
  { id: "hackpack", pos: [30, -12], radius: 9, ref: "U2" },
  { id: "gritloom", pos: [-32, 20], radius: 9, ref: "U3" },
  { id: "spacesweep", pos: [32, 20], radius: 9, ref: "U4" },
  { id: "duinominer", pos: [-14, 40], radius: 8, ref: "U5" },
  { id: "terminal", pos: [16, 40], radius: 8, ref: "U6" },
];

export const projectById = (id: string) => projects.find((p) => p.id === id)!;

// Older web projects served from this site at sabhya.me/<repo>/ (they used to be on GitHub Pages).
export const hosted: { title: string; blurb: string; path: string }[] = [
  { title: "Manim AI Code Generator", blurb: "Describe an animation in plain English and get Manim code back.", path: "/Manim-AI-Code-Generator/" },
  { title: "Stock Market Simulator", blurb: "Try out investment strategies without risking real money.", path: "/Stock-Market-Simulator/" },
  { title: "Food to Recipe Convertor", blurb: "Turn a photo of food into a recipe with ingredients and steps.", path: "/Food-to-Recipe-Convertor/" },
  { title: "Skribbl IRL", blurb: "A helper for playing Skribbl-style drawing games in real life.", path: "/skribbl-irl/" },
  { title: "Tambola", blurb: "A housie / tambola number counter.", path: "/Tambola/" },
  { title: "VAC with Camera", blurb: "A virtual audio cable from mic to speakers, plus a camera view.", path: "/VAC-with-Camera/" },
  { title: "Smart Door Remote", blurb: "A web remote for my smart door.", path: "/smart-door-control/" },
  { title: "Echoes of Ages", blurb: "My Codédex December challenge entry.", path: "/CODEDEX-DECEMBER/" },
  { title: "Chronos Shift", blurb: "A Codédex challenge game about the changing of time.", path: "/CODEDEX-DECEMBER-CHALLENGE/" },
  { title: "Three.js 3D portfolio", blurb: "An earlier React + Three.js portfolio experiment.", path: "/reactjs18-3d-portfolio/" },
  { title: "Hack Club website", blurb: "A personal website made for Hack Club.", path: "/website-hackclub/" },
];
