"use client";
import { useMemo } from "react";
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";
import { RigidBody, CuboidCollider, CylinderCollider } from "@react-three/rapier";
import { Label } from "./Label";
import { zones, projectById } from "@/data";

export const HALF = 80; // drivable half-size of the board
const SILK = "#f2eee3";
const COPPER = "#d9a441";
const MASK = "#0d4a35";
const FONT = "/fonts/SpaceGrotesk-Bold.woff";
const MONO = "/fonts/JetBrainsMono-Bold.woff";

// Deterministic PRNG so the board looks the same on every visit.
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

type Seg = { x: number; z: number; len: number; rot: number };

function segs(points: [number, number][], w = 0.6): Seg[] {
  const out: Seg[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, az] = points[i];
    const [bx, bz] = points[i + 1];
    const len = Math.hypot(bx - ax, bz - az);
    if (len < 0.01) continue;
    out.push({ x: (ax + bx) / 2, z: (az + bz) / 2, len: len + w, rot: Math.atan2(bx - ax, bz - az) });
  }
  return out;
}

function Traces() {
  const { pieces, joints } = useMemo(() => {
    const pieces: Seg[] = [];
    const joints: [number, number][] = [];
    zones.forEach((z, i) => {
      if (z.id === "contact") return;
      const off = (i - 4) * 1.3;
      const [zx, zz] = z.pos;
      const dir = Math.sign(zz) || 1;
      const y1 = dir * 9;
      // bus out of the centre, a 45° chamfer, then across to the landmark
      const midZ = zz - dir * Math.min(Math.abs(zx), Math.abs(zz) - 12) * 0.5;
      const pts: [number, number][] = [
        [off, dir * 3],
        [off, y1],
        [off + Math.sign(zx || 1) * Math.abs(midZ - y1) * 0.5, midZ],
        [zx * 0.75, midZ],
        [zx, zz - dir * Math.max(4, Math.abs(zz - midZ) * 0.3)],
      ];
      pieces.push(...segs(pts));
      pts.forEach((p) => joints.push(p));
    });
    return { pieces, joints };
  }, []);

  return (
    <group position={[0, 0.015, 0]}>
      {pieces.map((s, i) => (
        <mesh key={i} position={[s.x, 0, s.z]} rotation={[0, s.rot, 0]} receiveShadow>
          <boxGeometry args={[0.6, 0.03, s.len]} />
          <meshStandardMaterial color={COPPER} metalness={0.7} roughness={0.35} />
        </mesh>
      ))}
      {joints.map(([x, z], i) => (
        <mesh key={`j${i}`} position={[x, 0.005, z]} receiveShadow>
          <cylinderGeometry args={[0.55, 0.55, 0.035, 20]} />
          <meshStandardMaterial color={COPPER} metalness={0.7} roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
}

function Via({ x, z, r = 0.5 }: { x: number; z: number; r?: number }) {
  return (
    <group position={[x, 0.02, z]}>
      <mesh>
        <cylinderGeometry args={[r, r, 0.04, 20]} />
        <meshStandardMaterial color={COPPER} metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.01, 0]}>
        <cylinderGeometry args={[r * 0.45, r * 0.45, 0.05, 16]} />
        <meshStandardMaterial color="#07130e" />
      </mesh>
    </group>
  );
}

function Chip({ x, z, w, d, rot = 0, label }: { x: number; z: number; w: number; d: number; rot?: number; label?: string }) {
  const pins = Math.max(2, Math.floor(d / 0.6));
  return (
    <RigidBody type="fixed" position={[x, 0, z]} rotation={[0, rot, 0]} colliders={false}>
      <CuboidCollider args={[w / 2 + 0.3, 0.4, d / 2]} position={[0, 0.4, 0]} />
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, 0.6, d]} />
        <meshStandardMaterial color="#17171c" roughness={0.45} />
      </mesh>
      <mesh position={[-w / 2 + 0.4, 0.66, -d / 2 + 0.4]}>
        <cylinderGeometry args={[0.15, 0.15, 0.02, 12]} />
        <meshStandardMaterial color="#2c2c33" />
      </mesh>
      {Array.from({ length: pins }).map((_, i) => {
        const pz = -d / 2 + (i + 0.5) * (d / pins);
        return [-1, 1].map((s) => (
          <mesh key={`${i}${s}`} position={[s * (w / 2 + 0.18), 0.12, pz]} castShadow>
            <boxGeometry args={[0.36, 0.1, 0.22]} />
            <meshStandardMaterial color="#c9ccd3" metalness={0.9} roughness={0.25} />
          </mesh>
        ));
      })}
      {label && (
        <Label font={MONO} fontSize={Math.min(w, d) * 0.18} position={[0, 0.66, 0.2]} rotation={[-Math.PI / 2, 0, 0]} color="#bdbdc7" anchorX="center" anchorY="middle">
          {label}
        </Label>
      )}
    </RigidBody>
  );
}

function Capacitor({ x, z }: { x: number; z: number }) {
  return (
    <RigidBody type="fixed" position={[x, 0, z]} colliders={false}>
      <CylinderCollider args={[1, 0.7]} position={[0, 1, 0]} />
      <mesh position={[0, 1, 0]} castShadow>
        <cylinderGeometry args={[0.7, 0.7, 2, 24]} />
        <meshStandardMaterial color="#26305a" roughness={0.35} metalness={0.2} />
      </mesh>
      <mesh position={[0.35, 1, 0]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.705, 0.705, 2, 24, 1, true, -0.4, 0.8]} />
        <meshStandardMaterial color="#c8ccd8" />
      </mesh>
      <mesh position={[0, 2.01, 0]}>
        <cylinderGeometry args={[0.66, 0.66, 0.02, 24]} />
        <meshStandardMaterial color="#b9bcc6" metalness={0.8} roughness={0.3} />
      </mesh>
    </RigidBody>
  );
}

const BANDS = ["#7a4a1e", "#111", "#d43b2a", "#e08a1e", "#d8c52a"];
function Resistor({ x, z, rot }: { x: number; z: number; rot: number }) {
  return (
    <RigidBody position={[x, 0.4, z]} rotation={[0, rot, Math.PI / 2]} colliders="hull" mass={0.4} linearDamping={0.4} angularDamping={0.4}>
      <mesh castShadow>
        <cylinderGeometry args={[0.32, 0.32, 1.4, 14]} />
        <meshStandardMaterial color="#d9c49a" roughness={0.6} />
      </mesh>
      {[-0.4, -0.18, 0.04, 0.36].map((y, i) => (
        <mesh key={i} position={[0, y, 0]}>
          <cylinderGeometry args={[0.33, 0.33, 0.1, 14]} />
          <meshStandardMaterial color={BANDS[i]} />
        </mesh>
      ))}
    </RigidBody>
  );
}

function Decor() {
  const items = useMemo(() => {
    const r = rng(42);
    const keepClear = (x: number, z: number) =>
      Math.abs(x) < 10 ||
      Math.abs(z) < 4 ||
      zones.some((zn) => Math.hypot(zn.pos[0] - x, zn.pos[1] - z) < zn.radius + 6);
    const vias: [number, number][] = [];
    const resistors: [number, number, number][] = [];
    for (let i = 0; i < 160 && vias.length < 70; i++) {
      const x = (r() * 2 - 1) * (HALF - 4);
      const z = (r() * 2 - 1) * (HALF - 4);
      if (!keepClear(x, z)) vias.push([x, z]);
    }
    for (let i = 0; i < 200 && resistors.length < 14; i++) {
      const x = (r() * 2 - 1) * (HALF - 8);
      const z = (r() * 2 - 1) * (HALF - 8);
      if (!keepClear(x, z)) resistors.push([x, z, r() * Math.PI]);
    }
    return { vias, resistors };
  }, []);
  return (
    <>
      {items.vias.map(([x, z], i) => (
        <Via key={i} x={x} z={z} r={0.35 + (i % 3) * 0.12} />
      ))}
      {items.resistors.map(([x, z, rot], i) => (
        <Resistor key={i} x={x} z={z} rot={rot} />
      ))}
      <Chip x={-15} z={-2} w={3} d={5} label="SA-2040" />
      <Chip x={17} z={2} w={2.4} d={3.2} rot={0.0} label="FLASH" />
      <Chip x={-52} z={-40} w={4} d={6} rot={0.4} label="KiCad" />
      <Chip x={54} z={-44} w={3} d={4} rot={-0.3} label="QMK" />
      <Chip x={-56} z={52} w={3} d={3} label="Go" />
      <Chip x={50} z={56} w={3.5} d={3.5} rot={0.7} label="Swift" />
      <Capacitor x={-20} z={8} />
      <Capacitor x={22} z={-6} />
      <Capacitor x={-44} z={-58} />
      <Capacitor x={60} z={0} />
      <Capacitor x={-62} z={6} />
      <Capacitor x={8} z={-60} />
    </>
  );
}

function Silkscreen() {
  return (
    <group position={[0, 0.05, 0]}>
      <Label font={FONT} fontSize={4.2} letterSpacing={0.04} position={[0, 0, -6]} rotation={[-Math.PI / 2, 0, 0]} color={SILK} anchorX="center" anchorY="middle">
        SABHYA AGGARWAL
      </Label>
      <Label font={MONO} fontSize={0.9} letterSpacing={0.1} position={[0, 0, -2.4]} rotation={[-Math.PI / 2, 0, 0]} color={SILK} anchorX="center" anchorY="middle">
        STUDENT · MAKER · DELHI, IN · REV 2026
      </Label>
      <Label font={MONO} fontSize={0.6} position={[0, 0, 22]} rotation={[-Math.PI / 2, 0, 0]} color={SILK} fillOpacity={0.6} anchorX="center" anchorY="middle">
        {"// I USE ARCH BTW"}
      </Label>
      {zones.map((z) => {
        const p = projectById(z.id);
        const side = z.pos[1] < 0 ? 1 : -1;
        return (
          <Label
            key={z.id}
            font={MONO}
            fontSize={0.95}
            position={[z.pos[0], 0, z.pos[1] + side * (z.radius - 0.5)]}
            rotation={[-Math.PI / 2, 0, 0]}
            color={SILK}
            anchorX="center"
            anchorY="middle"
          >
            {`${z.ref}  ${p.title.toUpperCase()}`}
          </Label>
        );
      })}
      {/* board outline */}
      {[
        [0, -HALF - 1, HALF * 2 + 2, 0.25],
        [0, HALF + 1, HALF * 2 + 2, 0.25],
        [-HALF - 1, 0, 0.25, HALF * 2 + 2],
        [HALF + 1, 0, 0.25, HALF * 2 + 2],
      ].map(([x, z, w, d], i) => (
        <mesh key={i} position={[x, 0, z]}>
          <boxGeometry args={[w, 0.01, d]} />
          <meshBasicMaterial color={SILK} />
        </mesh>
      ))}
    </group>
  );
}

// Soldermask with a faint fab grid and speckle so the board doesn't read as flat paint.
function useMaskTexture() {
  return useMemo(() => {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d")!;
    g.fillStyle = MASK;
    g.fillRect(0, 0, 512, 512);
    const r = rng(7);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.06)";
      g.fillRect(r() * 512, r() * 512, 2, 2);
    }
    g.strokeStyle = "rgba(160,220,190,0.07)";
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    g.fillStyle = "rgba(160,220,190,0.12)";
    for (let x = 0; x <= 512; x += 64) for (let y = 0; y <= 512; y += 64) g.fillRect(x - 3, y - 3, 6, 6);
    const t = new CanvasTexture(c);
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(21, 21);
    t.anisotropy = 8;
    t.colorSpace = SRGBColorSpace;
    return t;
  }, []);
}

export function Board() {
  const mask = useMaskTexture();
  return (
    <>
      <RigidBody type="fixed" colliders={false} friction={0.8}>
        <CuboidCollider args={[HALF + 6, 5, HALF + 6]} position={[0, -5, 0]} />
        {/* invisible walls just inside the board edge */}
        <CuboidCollider args={[HALF + 2, 4, 0.5]} position={[0, 4, -HALF - 1.5]} />
        <CuboidCollider args={[HALF + 2, 4, 0.5]} position={[0, 4, HALF + 1.5]} />
        <CuboidCollider args={[0.5, 4, HALF + 2]} position={[-HALF - 1.5, 4, 0]} />
        <CuboidCollider args={[0.5, 4, HALF + 2]} position={[HALF + 1.5, 4, 0]} />
      </RigidBody>
      <mesh position={[0, -0.6, 0]} receiveShadow>
        <boxGeometry args={[HALF * 2 + 12, 1.2, HALF * 2 + 12]} />
        <meshStandardMaterial map={mask} roughness={0.42} metalness={0.08} />
      </mesh>
      {/* FR4 edge */}
      <mesh position={[0, -1.3, 0]}>
        <boxGeometry args={[HALF * 2 + 12.2, 0.3, HALF * 2 + 12.2]} />
        <meshStandardMaterial color="#c9b98a" roughness={0.9} />
      </mesh>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
        <Via key={i} x={sx * (HALF - 2)} z={sz * (HALF - 2)} r={2.2} />
      ))}
      <Traces />
      <Silkscreen />
      <Decor />
    </>
  );
}
