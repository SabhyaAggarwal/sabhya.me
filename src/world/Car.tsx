"use client";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RigidBody, CuboidCollider, type RapierRigidBody } from "@react-three/rapier";
import { Group, Quaternion, Vector3, MathUtils } from "three";
import { Label } from "./Label";
import { car, input, getUI, bump } from "./state";
import { zones } from "@/data";

const MAX = 14; // m/s forward
// ?at=<project id> drops you next to that landmark (handy for sharing).
function spawnPoint() {
  if (typeof window !== "undefined") {
    const id = new URLSearchParams(window.location.search).get("at");
    const z = zones.find((z) => z.id === id);
    if (z) return new Vector3(z.pos[0], 1.2, z.pos[1] + z.radius * 0.7);
  }
  return new Vector3(0, 1.2, 6);
}
const SPAWN = spawnPoint();
const q = new Quaternion();
const fwd = new Vector3();

export function Car() {
  const body = useRef<RapierRigidBody>(null);
  const wheels = useRef<Group[]>([]);
  const fronts = useRef<Group[]>([]);
  const chassis = useRef<Group>(null);
  const roll = useRef(0);
  const jumpLatch = useRef(false);
  // what we asked the physics for last frame, to spot crashes
  const asked = useRef({ x: 0, z: 0, vy: 0 });

  useFrame((_, rawDt) => {
    const b = body.current;
    if (!b) return;
    const dt = Math.min(rawDt, 1 / 30);
    const started = getUI().started;

    const throttle = started ? MathUtils.clamp(input.ky + input.jy, -1, 1) : 0;
    const steer = started ? MathUtils.clamp(input.kx + input.jx, -1, 1) : 0;

    const r = b.rotation();
    q.set(r.x, r.y, r.z, r.w);
    fwd.set(0, 0, -1).applyQuaternion(q).setY(0).normalize();
    const v = b.linvel();
    const p = b.translation();
    const cur = v.x * fwd.x + v.z * fwd.z;
    const grounded = p.y < 1.1 && Math.abs(v.y) < 1.5;

    // Crash: we asked for one velocity and the world gave us much less.
    const lost = Math.hypot(asked.current.x - v.x, asked.current.z - v.z);
    if (lost > 4) {
      bump(Math.min(1, (lost - 3) / 9));
      if (lost > 8) navigator.vibrate?.(40);
    }
    // Hard landing after a jump or a fall.
    if (asked.current.vy < -9 && v.y > -2) bump(Math.min(0.5, (-asked.current.vy - 8) / 14));

    const target = throttle * (throttle > 0 ? MAX : MAX * 0.55);
    const k = throttle !== 0 ? 2.6 : 1.4;
    let speed = grounded ? MathUtils.lerp(cur, target, 1 - Math.exp(-dt * k)) : cur;
    if (Math.abs(speed) < 0.02 && throttle === 0) speed = 0;

    b.setLinvel({ x: fwd.x * speed, y: v.y, z: fwd.z * speed }, true);
    asked.current = { x: fwd.x * speed, z: fwd.z * speed, vy: v.y };
    const turn = steer * MathUtils.clamp(speed / 5, -1, 1) * 2.3;
    b.setAngvel({ x: 0, y: turn, z: 0 }, true);

    if (input.jump && grounded && !jumpLatch.current) {
      b.applyImpulse({ x: 0, y: 9 * b.mass(), z: 0 }, true);
      jumpLatch.current = true;
    }
    if (!input.jump) jumpLatch.current = false;

    if (input.reset || p.y < -10) {
      b.setTranslation(SPAWN, true);
      b.setLinvel({ x: 0, y: 0, z: 0 }, true);
      b.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
      input.reset = false;
      asked.current = { x: 0, z: 0, vy: 0 };
    }

    car.pos.set(p.x, p.y, p.z);
    car.speed = speed;
    car.heading = Math.atan2(-fwd.x, -fwd.z);

    // Cosmetics: wheel spin, steering, body lean.
    roll.current += (speed * dt) / 0.45;
    wheels.current.forEach((w) => w && (w.rotation.x = -roll.current));
    fronts.current.forEach((f) => f && (f.rotation.y = MathUtils.lerp(f.rotation.y, steer * 0.45, 0.2)));
    if (chassis.current) {
      chassis.current.rotation.z = MathUtils.lerp(chassis.current.rotation.z, -turn * 0.05, 0.1);
      chassis.current.rotation.x = MathUtils.lerp(chassis.current.rotation.x, (target - cur) * -0.004, 0.1);
    }
  });

  const wheel = (x: number, z: number, i: number, front: boolean) => (
    <group
      key={i}
      position={[x, 0.45, z]}
      ref={(g) => {
        if (g && front) fronts.current[i] = g;
      }}
    >
      <group ref={(g) => { if (g) wheels.current[i] = g; }}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.45, 0.45, 0.4, 20]} />
          <meshStandardMaterial color="#1b1b1f" roughness={0.9} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[x > 0 ? 0.21 : -0.21, 0, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.02, 12]} />
          <meshStandardMaterial color="#e8b04a" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );

  return (
    <RigidBody
      ref={body}
      position={SPAWN.toArray()}
      colliders={false}
      enabledRotations={[false, true, false]}
      linearDamping={0.2}
      angularDamping={2}
      ccd
      name="car"
    >
      <CuboidCollider args={[0.95, 0.45, 1.5]} position={[0, 0.55, 0]} friction={0.2} density={3} />
      <group ref={chassis}>
        {/* PCB chassis */}
        <mesh position={[0, 0.55, 0]} castShadow>
          <boxGeometry args={[1.7, 0.16, 3]} />
          <meshStandardMaterial color="#5b3fd6" roughness={0.6} />
        </mesh>
        {/* MCU on top */}
        <mesh position={[0, 0.78, 0.15]} castShadow>
          <boxGeometry args={[1, 0.3, 1]} />
          <meshStandardMaterial color="#141418" roughness={0.4} />
        </mesh>
        <Label
          font="/fonts/IBMPlexMono-SemiBold.woff"
          fontSize={0.17}
          position={[0, 0.94, 0.15]}
          rotation={[-Math.PI / 2, 0, 0]}
          color="#d8d8e0"
          anchorX="center"
          anchorY="middle"
        >
          {"SA-2040"}
        </Label>
        {/* keycap cabin */}
        <mesh position={[0, 1.0, 0.95]} castShadow>
          <boxGeometry args={[1.1, 0.55, 0.8]} />
          <meshStandardMaterial color="#f3efe4" roughness={0.5} />
        </mesh>
        {/* headlights */}
        {[-0.55, 0.55].map((x) => (
          <mesh key={x} position={[x, 0.6, -1.52]}>
            <boxGeometry args={[0.3, 0.12, 0.05]} />
            <meshStandardMaterial color="#fff6c8" emissive="#ffe27a" emissiveIntensity={2} />
          </mesh>
        ))}
        {/* tail LEDs */}
        {[-0.6, 0.6].map((x) => (
          <mesh key={x} position={[x, 0.6, 1.52]}>
            <boxGeometry args={[0.25, 0.1, 0.05]} />
            <meshStandardMaterial color="#ff3b5c" emissive="#ff1f4b" emissiveIntensity={1.5} />
          </mesh>
        ))}
        {/* antenna */}
        <mesh position={[0.6, 1.3, 1.2]}>
          <cylinderGeometry args={[0.02, 0.02, 1.2]} />
          <meshStandardMaterial color="#888" />
        </mesh>
        <mesh position={[0.6, 1.92, 1.2]}>
          <sphereGeometry args={[0.08]} />
          <meshStandardMaterial color="#ff5fa2" emissive="#ff5fa2" emissiveIntensity={1.5} />
        </mesh>
      </group>
      {wheel(-0.95, -1.0, 0, true)}
      {wheel(0.95, -1.0, 1, true)}
      {wheel(-0.95, 1.0, 2, false)}
      {wheel(0.95, 1.0, 3, false)}
    </RigidBody>
  );
}
