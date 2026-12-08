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
    "https://sabhya.cfd/",
    "https://sabhya.vip/",
    "https://sabhya.ai/",
  ],
  avatar: "https://avatars.githubusercontent.com/SabhyaAggarwal?s=460",
  tagline: "I make circuit boards, keyboards and software, mostly for fun.",
  short:
    "I'm a student in Delhi. I design circuit boards and keyboards, and I write software, mostly in TypeScript, Go and Swift.",
  about: [
    "I'm a student in Delhi and I've been building things on GitHub since May 2025. Some weeks I'm routing a PCB in KiCad, other weeks I'm deep in a TypeScript or Go project.",
    "The biggest thing I work on is PancakeSlicer, a 3D printer slicer that can do non-planar prints. I'm one of its main contributors. I've also made a few boards of my own: a keyboard that switches between steno and QWERTY, a macropad, a DuinoCoin miner, and an RP2040 board I made look cheap on purpose.",
    "I'm in the Hack Club Slack a lot. I've contributed to the YSWS catalog and I run a couple of bots there. I use Arch, btw.",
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
      "A slicer for 3D printers that can print in curved, non-planar layers. It's built on OrcaSlicer's engine, runs in the browser from one Docker container (or as a desktop app), and sends prints straight to Bambu, Klipper, OctoPrint or PrusaLink.",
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
      "Tracks how long you actually spend building when you work with AI tools. A small Go program on your computer works it out from your editor, tests and git, and you can export the results to show someone.",
    tags: ["Go", "SQLite", "React", "Privacy"],
    links: [{ label: "GitHub", href: `${GITHUB}/gritloom` }],
  },
  {
    id: "spacesweep",
    title: "SpaceSweep",
    kind: "software",
    blurb:
      "A Mac app that finds what's eating your disk: Xcode leftovers, package caches, old build folders and downloads you forgot about. It shows when you last opened each one and how safe it is to delete.",
    tags: ["Swift", "SwiftUI", "macOS"],
    links: [{ label: "GitHub", href: `${GITHUB}/SpaceSweep` }],
  },
  {
    id: "hackpack",
    title: "Hack Pack, reverse engineered",
    kind: "hardware",
    blurb:
      "Docs for every CrunchLabs Hack Pack box: code that compiles, rebuilt CAD files, parts lists and wiring. Enough to build one without buying the kit.",
    tags: ["C++", "CAD", "Arduino", "Docs"],
    links: [{ label: "GitHub", href: `${GITHUB}/hackpack-reverse-engineered-public` }],
  },
  {
    id: "keyboards",
    title: "Keyboards & macropads",
    kind: "hardware",
    blurb:
      "Polyglot switches between stenography and QWERTY. The Number Pad runs on a XIAO RP2040, and SabhyaPad is a six-key macropad running QMK. I designed them in KiCad and Onshape.",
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
      "A board with three Raspberry Pi Picos that mine DuinoCoin, a Wemos D1 mini for Wi-Fi, and an OLED screen that walks you through setup. It earns basically nothing, but it was fun to make.",
    tags: ["PCB", "RP2040", "ESP8266"],
    links: [{ label: "GitHub", href: `${GITHUB}/DuinoMiner` }],
  },
  {
    id: "terminal",
    title: "AnyClaude & tools",
    kind: "software",
    blurb:
      "AnyClaude lets you point Claude Code at your own AI gateway. Also here: Flick-Fetch, a yt-dlp downloader I made for the boot.dev hackathon, and a Manim generator that turns a plain-English description into a math animation.",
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
      "Everything I make goes on GitHub. Open an issue there, or find me in the Hack Club Slack. I also have a few other domains, each a different small site.",
    tags: ["GitHub", "Hack Club"],
    links: [
      { label: "github.com/SabhyaAggarwal", href: GITHUB },
      { label: "sabhya.cfd", href: "https://sabhya.cfd/" },
      { label: "sabhya.vip", href: "https://sabhya.vip/" },
      { label: "sabhya.ai", href: "https://sabhya.ai/" },
      { label: "sabhya.host", href: "/sabhya.host/" },
    ],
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

// My other domains. Each one is its own small site that does something different.
export const domains: { title: string; blurb: string; href: string }[] = [
  { title: "sabhya.cfd", blurb: "A wind tunnel with my name in it. Stir the live fluid simulation, then read the report.", href: "https://sabhya.cfd/" },
  { title: "sabhya.vip", blurb: "You're on the list. Get your pass and see tonight's lineup.", href: "https://sabhya.vip/" },
  { title: "sabhya.ai", blurb: "Chat with sabhya-1, a language model with exactly one parameter: me.", href: "https://sabhya.ai/" },
  { title: "sabhya.host", blurb: "Log in as a guest to a shell and poke around for my projects.", href: "/sabhya.host/" },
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
