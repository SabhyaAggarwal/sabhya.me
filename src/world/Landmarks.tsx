"use client";
import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RigidBody, CuboidCollider, CylinderCollider } from "@react-three/rapier";
import { RoundedBox } from "@react-three/drei";
import { Label } from "./Label";
import { Group, Mesh, MeshBasicMaterial, MeshStandardMaterial } from "three";
import { zones } from "@/data";
import { car, setUI } from "./state";
import { track } from "@/track";

const MONO = "/fonts/IBMPlexMono-SemiBold.woff";
const FONT = "/fonts/ShareTech.woff";
const at = (id: string) => {
  const z = zones.find((z) => z.id === id)!;
  return [z.pos[0], 0, z.pos[1]] as [number, number, number];
};

/* ---------- U1 PancakeSlicer: a printer printing a non-planar pancake stack ---------- */
function Pancake() {
  const head = useRef<Group>(null);
  const gantry = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (head.current) {
      head.current.position.x = Math.sin(t * 1.3) * 2.2;
      head.current.position.y = 3.6 + Math.sin(t * 2.6) * 0.25 + Math.cos(t * 1.3) * 0.2; // non-planar wiggle
    }
    if (gantry.current) gantry.current.position.z = Math.cos(t * 0.9) * 1.6;
  });
  const post = (x: number, z: number) => (
    <mesh key={`${x}${z}`} position={[x, 3.5, z]} castShadow>
      <boxGeometry args={[0.4, 7, 0.4]} />
      <meshStandardMaterial color="#2b2d35" metalness={0.6} roughness={0.4} />
    </mesh>
  );
  return (
    <group position={at("pancake")}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[4.2, 0.4, 4.2]} position={[0, 0.4, 0]} />
        {/* the pancake stack being printed */}
        <CylinderCollider args={[1.05, 2.15]} position={[0, 1.85, 0]} />
        {/* top frame rails */}
        <CuboidCollider args={[4, 0.2, 0.2]} position={[0, 7, -3.8]} />
        <CuboidCollider args={[4, 0.2, 0.2]} position={[0, 7, 3.8]} />
        {[[-3.8, -3.8], [3.8, -3.8], [-3.8, 3.8], [3.8, 3.8]].map(([x, z]) => (
          <CuboidCollider key={`${x}${z}`} args={[0.3, 3.5, 0.3]} position={[x, 3.5, z]} />
        ))}
      </RigidBody>
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[8.4, 0.8, 8.4]} />
        <meshStandardMaterial color="#1e2027" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.85, 0]} receiveShadow>
        <boxGeometry args={[6.6, 0.1, 6.6]} />
        <meshStandardMaterial color="#b8873a" metalness={0.5} roughness={0.5} />
      </mesh>
      {post(-3.8, -3.8)}
      {post(3.8, -3.8)}
      {post(-3.8, 3.8)}
      {post(3.8, 3.8)}
      {[-3.8, 3.8].map((z) => (
        <mesh key={z} position={[0, 7, z]} castShadow>
          <boxGeometry args={[8, 0.35, 0.35]} />
          <meshStandardMaterial color="#2b2d35" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
      {/* pancakes */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.sin(i * 2.1) * 0.12, 1.05 + i * 0.34, Math.cos(i * 1.7) * 0.12]} castShadow>
          <cylinderGeometry args={[2.1 - i * 0.04, 2.15 - i * 0.04, 0.3, 40]} />
          <meshStandardMaterial color={i % 2 ? "#d99a4e" : "#e3ab5f"} roughness={0.8} />
        </mesh>
      ))}
      {/* syrup + butter */}
      <mesh position={[0, 2.78, 0]}>
        <cylinderGeometry args={[1.8, 1.9, 0.08, 40]} />
        <meshStandardMaterial color="#7a3d0c" roughness={0.15} metalness={0.1} transparent opacity={0.92} />
      </mesh>
      <mesh position={[0.2, 3.0, -0.1]} rotation={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[0.7, 0.35, 0.7]} />
        <meshStandardMaterial color="#ffe58a" roughness={0.4} />
      </mesh>
      {/* gantry + head */}
      <group ref={gantry}>
        <mesh position={[0, 5.2, 0]} castShadow>
          <boxGeometry args={[7.6, 0.3, 0.3]} />
          <meshStandardMaterial color="#3a3d48" metalness={0.7} roughness={0.3} />
        </mesh>
        <group ref={head}>
          <mesh castShadow>
            <boxGeometry args={[0.9, 1.1, 0.9]} />
            <meshStandardMaterial color="#ff8a3d" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.75, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.2, 0.4, 12]} />
            <meshStandardMaterial color="#d9a441" metalness={0.9} roughness={0.2} />
          </mesh>
          <pointLight position={[0, -1, 0]} color="#ffb347" intensity={6} distance={5} />
        </group>
      </group>
    </group>
  );
}

/* ---------- SW1 Keyboards: knockable giant keycaps ---------- */
const CAPS = ["S", "A", "B", "H", "Y", "A", "Q", "W", "E", "R", "T", "Y"];
const CAP_COLORS = ["#f1ebdc", "#b9a6f0", "#f1ebdc", "#b9a6f0", "#f1ebdc", "#ff7a59"];
function Keyboards() {
  const [cx, , cz] = at("keyboards");
  return (
    <group>
      {CAPS.map((ch, i) => {
        const row = Math.floor(i / 6);
        const col = i % 6;
        const x = cx + (col - 2.5) * 2.4 + row * 0.8;
        const z = cz + (row - 0.5) * 2.6;
        return (
          <RigidBody key={i} position={[x, 0.75, z]} colliders={false} linearDamping={0.3} angularDamping={0.3}>
            <CuboidCollider args={[1, 0.7, 1]} density={0.15} />
            <RoundedBox args={[2, 1.4, 2]} radius={0.22} smoothness={3} castShadow>
              <meshStandardMaterial color={CAP_COLORS[(i + row) % CAP_COLORS.length]} roughness={0.55} />
            </RoundedBox>
            <Label font={FONT} fontSize={0.9} position={[0, 0.71, 0]} rotation={[-Math.PI / 2, 0, 0]} color="#22222a" anchorX="center" anchorY="middle">
              {ch}
            </Label>
          </RigidBody>
        );
      })}
    </group>
  );
}

/* ---------- U2 Hack Pack: a pyramid of cardboard boxes ---------- */
function HackPack() {
  const [cx, , cz] = at("hackpack");
  const boxes: [number, number, number][] = [];
  [3, 2, 1].forEach((n, layer) => {
    for (let i = 0; i < n; i++) boxes.push([cx + (i - (n - 1) / 2) * 2.3, 0.9 + layer * 1.8, cz]);
  });
  return (
    <group>
      {boxes.map((p, i) => (
        <RigidBody key={i} position={p} colliders={false} linearDamping={0.2}>
          <CuboidCollider args={[1.1, 0.9, 1.1]} density={0.1} />
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.2, 1.8, 2.2]} />
            <meshStandardMaterial color="#c79c62" roughness={0.95} />
          </mesh>
          <mesh position={[0, 0.905, 0]}>
            <boxGeometry args={[0.5, 0.01, 2.21]} />
            <meshStandardMaterial color="#e6d3a6" roughness={0.6} />
          </mesh>
          <Label font={MONO} fontSize={0.28} position={[0, 0.2, 1.11]} color="#4a3318" anchorX="center" anchorY="middle">
            {`BOX ${String(i + 1).padStart(2, "0")}`}
          </Label>
        </RigidBody>
      ))}
    </group>
  );
}

/* ---------- U3 GritLoom: a loom weaving coloured threads ---------- */
const THREADS = ["#ff6b6b", "#ffd166", "#06d6a0", "#4cc9f0", "#b39cf5", "#ff8fab"];
function Loom() {
  const shuttle = useRef<Group>(null);
  const weft = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (shuttle.current) shuttle.current.position.x = Math.sin(t * 1.6) * 3.2;
    if (weft.current) weft.current.position.y = ((t * 0.25) % 1) * 0.6;
  });
  return (
    <group position={at("gritloom")}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[0.35, 3, 0.35]} position={[-4.2, 3, 0]} />
        <CuboidCollider args={[0.35, 3, 0.35]} position={[4.2, 3, 0]} />
        {/* the wall of threads between the posts, and the top beam */}
        <CuboidCollider args={[3.9, 2.8, 0.2]} position={[0, 3.2, 0]} />
        <CuboidCollider args={[4.6, 0.25, 0.3]} position={[0, 6.1, 0]} />
      </RigidBody>
      {[-4.2, 4.2].map((x) => (
        <mesh key={x} position={[x, 3, 0]} castShadow>
          <boxGeometry args={[0.6, 6, 0.6]} />
          <meshStandardMaterial color="#8a5a3b" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, 6.1, 0]} castShadow>
        <boxGeometry args={[9.2, 0.5, 0.6]} />
        <meshStandardMaterial color="#8a5a3b" roughness={0.8} />
      </mesh>
      {Array.from({ length: 18 }).map((_, i) => (
        <mesh key={i} position={[-3.4 + i * 0.4, 3.3, 0]} castShadow>
          <boxGeometry args={[0.08, 5.4, 0.08]} />
          <meshStandardMaterial color={THREADS[i % THREADS.length]} emissive={THREADS[i % THREADS.length]} emissiveIntensity={0.25} />
        </mesh>
      ))}
      <group ref={weft}>
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh key={i} position={[0, 1 + i * 0.32, 0.06]}>
            <boxGeometry args={[7.2, 0.14, 0.06]} />
            <meshStandardMaterial color={THREADS[(i + 2) % THREADS.length]} />
          </mesh>
        ))}
      </group>
      <group ref={shuttle} position={[0, 3, 0.25]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[0.18, 0.9, 6, 12]} />
          <meshStandardMaterial color="#f2d8a7" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

/* ---------- U4 SpaceSweep: a spinning hard-disk platter ---------- */
function SpaceSweep() {
  const platter = useRef<Mesh>(null);
  const arm = useRef<Group>(null);
  useFrame(({ clock }, dt) => {
    if (platter.current) platter.current.rotation.y += dt * 3;
    if (arm.current) arm.current.rotation.y = -0.6 + Math.sin(clock.elapsedTime * 1.7) * 0.35;
  });
  return (
    <group position={at("spacesweep")}>
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[0.5, 4.4]} position={[0, 0.5, 0]} />
        <CylinderCollider args={[0.25, 0.7]} position={[0, 1.1, 0]} />
      </RigidBody>
      <mesh position={[0, 0.35, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[4.6, 4.6, 0.7, 48]} />
        <meshStandardMaterial color="#2a2c33" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh ref={platter} position={[0, 0.8, 0]} castShadow>
        <cylinderGeometry args={[4, 4, 0.12, 64]} />
        <meshStandardMaterial color="#dfe3ea" metalness={1} roughness={0.12} />
      </mesh>
      <mesh position={[0, 0.95, 0]}>
        <cylinderGeometry args={[0.7, 0.7, 0.3, 24]} />
        <meshStandardMaterial color="#9aa0ab" metalness={0.9} roughness={0.25} />
      </mesh>
      <group ref={arm} position={[4.2, 1.1, 3]}>
        <mesh position={[-2.2, 0, -1.6]} rotation={[0, 0.63, 0]} castShadow>
          <boxGeometry args={[0.35, 0.12, 5.2]} />
          <meshStandardMaterial color="#c9ccd3" metalness={0.9} roughness={0.3} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.5, 0.5, 0.4, 20]} />
          <meshStandardMaterial color="#3a3d48" />
        </mesh>
      </group>
    </group>
  );
}

/* ---------- U5 DuinoMiner: three chips and floating coins ---------- */
// Coin spots relative to the miner: a ring on the ground, plus one above each chip (jump for those).
const COINS: [number, number, number][] = [
  ...Array.from({ length: 6 }, (_, i): [number, number, number] => {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    return [Math.cos(a) * 6, 1.1, Math.sin(a) * 4.8];
  }),
  [-2.3, 1.9, 0.4],
  [0, 1.9, 0.4],
  [2.3, 1.9, 0.4],
];
const RESPAWN_S = 6;

let audio: AudioContext | null = null;
function chime() {
  try {
    audio ??= new AudioContext();
    const t = audio.currentTime;
    [988, 1319].forEach((f, i) => {
      const o = audio!.createOscillator();
      const g = audio!.createGain();
      o.type = "triangle";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + i * 0.08);
      g.gain.exponentialRampToValueAtTime(0.12, t + i * 0.08 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.08 + 0.25);
      o.connect(g).connect(audio!.destination);
      o.start(t + i * 0.08);
      o.stop(t + i * 0.08 + 0.3);
    });
  } catch {
    /* no audio, no problem */
  }
}

function Coins({ origin }: { origin: [number, number, number] }) {
  const group = useRef<Group>(null);
  const rings = useRef<Group>(null);
  // time each coin was picked up (null = still there)
  const taken = useRef<(number | null)[]>(COINS.map(() => null));
  const allAt = useRef<number | null>(null);
  useEffect(() => setUI({ coins: 0, coinsTotal: COINS.length }), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const cy = car.pos.y + 0.55; // car body centre
    group.current?.children.forEach((c, i) => {
      const [x, y, z] = COINS[i];
      const mesh = c as Mesh;
      const mat = mesh.material as MeshStandardMaterial;
      const ring = rings.current?.children[i] as Mesh | undefined;
      const got = taken.current[i];
      if (got === null) {
        const wx = origin[0] + x;
        const wz = origin[2] + z;
        if (Math.hypot(car.pos.x - wx, car.pos.z - wz) < 1.7 && Math.abs(cy - y) < 1.3) {
          taken.current[i] = t;
          chime();
          const got = taken.current.filter((v) => v !== null).length;
          setUI({ coins: got });
          track("coin", { n: got });
          if (taken.current.every((v) => v !== null)) {
            allAt.current = t;
            track("all_coins");
          }
        }
        c.visible = true;
        c.rotation.z = t * 2 + i; // spin (coin is stood on its edge)
        c.position.set(x, y + Math.sin(t * 2 + i * 1.3) * 0.2, z);
        c.scale.setScalar(Math.min(1, c.scale.x + 0.08)); // pops back in after a respawn
        mat.opacity = 1;
        if (ring) ring.visible = false;
        return;
      }
      // collected: whirl up, grow, fade out, with a ring burst on the ground
      const k = Math.min(1, (t - got) / 0.6);
      const e = 1 - (1 - k) * (1 - k);
      c.visible = k < 1;
      c.rotation.z += 0.6;
      c.position.y = y + e * 2.2;
      c.scale.setScalar(1 + e * 0.6);
      mat.opacity = 1 - k;
      if (ring) {
        ring.visible = k < 1;
        ring.scale.setScalar(0.5 + e * 2.5);
        (ring.material as MeshBasicMaterial).opacity = 0.8 * (1 - k);
      }
      if (k >= 1) c.scale.setScalar(0.01);
    });
    // all mined: put them back after a short pause
    if (allAt.current !== null && t - allAt.current > RESPAWN_S) {
      taken.current = COINS.map(() => null);
      allAt.current = null;
      setUI({ coins: 0 });
    }
  });

  return (
    <>
      <group ref={group}>
        {COINS.map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.6, 0.6, 0.14, 32]} />
            <meshStandardMaterial color="#ffc93c" metalness={0.9} roughness={0.25} emissive="#7a5200" emissiveIntensity={0.35} transparent />
          </mesh>
        ))}
      </group>
      <group ref={rings}>
        {COINS.map(([x, , z], i) => (
          <mesh key={i} position={[x, 0.08, z]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
            <ringGeometry args={[0.55, 0.7, 40]} />
            <meshBasicMaterial color="#ffd75e" transparent depthWrite={false} />
          </mesh>
        ))}
      </group>
    </>
  );
}

function Miner() {
  const origin = at("duinominer");
  return (
    <group position={origin}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[3.6, 0.3, 2.4]} position={[0, 0.3, 0]} />
        {[-2.3, 0, 2.3].map((x) => (
          <CuboidCollider key={x} args={[0.8, 0.2, 1.3]} position={[x, 0.8, 0.4]} />
        ))}
      </RigidBody>
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.2, 0.6, 4.8]} />
        <meshStandardMaterial color="#1f7a4c" roughness={0.5} />
      </mesh>
      {[-2.3, 0, 2.3].map((x) => (
        <mesh key={x} position={[x, 0.8, 0.4]} castShadow>
          <boxGeometry args={[1.6, 0.4, 2.6]} />
          <meshStandardMaterial color="#151519" roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 0.75, -1.7]}>
        <boxGeometry args={[2.4, 0.3, 0.9]} />
        <meshStandardMaterial color="#0b0b10" emissive="#5ec8ff" emissiveIntensity={0.6} />
      </mesh>
      <Coins origin={origin} />
    </group>
  );
}

/* ---------- U6 Terminal monolith ---------- */
function Terminal() {
  const cursor = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (cursor.current) cursor.current.visible = Math.floor(clock.elapsedTime * 2) % 2 === 0;
  });
  return (
    <group position={at("terminal")}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[3.2, 2.6, 0.5]} position={[0, 2.6, 0]} />
      </RigidBody>
      <mesh position={[0, 2.6, 0]} castShadow>
        <boxGeometry args={[6.4, 5.2, 1]} />
        <meshStandardMaterial color="#121319" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[0, 2.75, 0.51]}>
        <planeGeometry args={[5.8, 4.4]} />
        <meshStandardMaterial color="#06090a" emissive="#0c1f17" emissiveIntensity={1} />
      </mesh>
      <Label
        font={MONO}
        fontSize={0.36}
        lineHeight={1.35}
        position={[-2.65, 4.75, 0.53]}
        color="#5dffa8"
        anchorX="left"
        anchorY="top"
      >
        {"$ whoami\nsabhya\n$ uname -o\nGNU/Linux (arch, btw)\n$ anyclaude --gw mine\nok: claude -> my gateway\n$"}
      </Label>
      <mesh ref={cursor} position={[-2.25, 1.6, 0.53]}>
        <planeGeometry args={[0.22, 0.38]} />
        <meshBasicMaterial color="#5dffa8" />
      </mesh>
    </group>
  );
}

/* ---------- J1 Contact: a USB-C port + a glowing pad ---------- */
function Contact() {
  const ring = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (ring.current) {
      const s = 1 + ((clock.elapsedTime * 0.6) % 1) * 0.5;
      ring.current.scale.set(s, 1, s);
      (ring.current.material as unknown as { opacity: number }).opacity = 1 - ((clock.elapsedTime * 0.6) % 1);
    }
  });
  return (
    <group position={at("contact")}>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[3.2, 3.2, 0.04, 48]} />
        <meshStandardMaterial color="#d9a441" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh ref={ring} position={[0, 0.06, 0]}>
        <torusGeometry args={[3.4, 0.08, 8, 64]} />
        <meshBasicMaterial color="#ff5fa2" transparent />
      </mesh>
      <Label font={FONT} fontSize={0.8} position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} color="#1a1206" anchorX="center" anchorY="middle">
        {"GITHUB"}
      </Label>
    </group>
  );
}

export function Landmarks() {
  return (
    <>
      <Pancake />
      <Keyboards />
      <HackPack />
      <Loom />
      <SpaceSweep />
      <Miner />
      <Terminal />
      <Contact />
    </>
  );
}
