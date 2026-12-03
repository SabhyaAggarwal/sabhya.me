"use client";
import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { Preload, Environment, Lightformer } from "@react-three/drei";
import { DirectionalLight, Vector3, Object3D } from "three";
import { Car } from "./Car";
import { Board } from "./Board";
import { Landmarks } from "./Landmarks";
import { car, setUI, shake } from "./state";
import { zones } from "@/data";

const OFFSET = new Vector3(8, 20, 19);
const look = new Vector3();
const want = new Vector3();
const reduceMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Rig() {
  const { camera, size } = useThree();
  // portrait screens see less sideways, so pull the camera back
  const zoom = size.width / size.height < 0.8 ? 1.45 : 1;
  const sun = useRef<DirectionalLight>(null);
  const target = useRef(new Object3D());
  const { scene } = useThree();

  useEffect(() => {
    scene.add(target.current);
    if (sun.current) sun.current.target = target.current;
    camera.position.copy(car.pos).add(OFFSET).add(new Vector3(0, 30, 30));
    return () => void scene.remove(target.current);
  }, [camera, scene]);

  useFrame(({ clock }, dt) => {
    const k = 1 - Math.exp(-dt * 3.5);
    // look a little ahead of the car so you see where you're going
    want.set(car.pos.x - Math.sin(car.heading) * car.speed * 0.25, 0, car.pos.z - Math.cos(car.heading) * car.speed * 0.25);
    look.lerp(want, k);
    camera.position.lerp(want.clone().addScaledVector(OFFSET, zoom), k);
    camera.lookAt(look);

    // Crash shake: a few layered sines (smoother than random jitter), fading fast.
    if (shake.amount > 0.001) {
      const s = reduceMotion ? 0 : shake.amount;
      const t = clock.elapsedTime * 38;
      camera.position.x += (Math.sin(t) + Math.sin(t * 2.3) * 0.5) * s * 0.55;
      camera.position.y += (Math.sin(t * 1.7 + 1) + Math.sin(t * 3.1) * 0.4) * s * 0.4;
      camera.position.z += Math.sin(t * 1.3 + 2) * s * 0.35;
      camera.rotation.z += Math.sin(t * 0.9 + 3) * s * 0.03;
      shake.amount *= Math.exp(-dt * 5);
    }

    if (sun.current) {
      sun.current.position.set(look.x + 18, 30, look.z + 10);
      target.current.position.copy(look);
    }

    // which landmark are we parked next to?
    let zone: string | null = null;
    for (const z of zones) {
      if (Math.hypot(car.pos.x - z.pos[0], car.pos.z - z.pos[1]) < z.radius) zone = z.id;
    }
    setUI({ zone });
  });

  return (
    <>
      <hemisphereLight args={["#cfe8ff", "#1b2a22", 0.75]} />
      <ambientLight intensity={0.1} />
      <directionalLight
        ref={sun}
        castShadow
        intensity={2.4}
        color="#fff1dc"
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        shadow-camera-near={1}
        shadow-camera-far={90}
        shadow-bias={-0.0004}
      />
    </>
  );
}

function Ready() {
  useEffect(() => setUI({ ready: true }), []);
  return null;
}

export default function Experience() {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ fov: 38, near: 0.5, far: 400, position: [7, 40, 50] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      style={{ position: "fixed", inset: 0 }}
    >
      <color attach="background" args={["#0a0e0c"]} />
      <fog attach="fog" args={["#0a0e0c", 55, 130]} />
      <Suspense fallback={null}>
        <Physics gravity={[0, -25, 0]} timeStep={1 / 60}>
          <Board />
          <Landmarks />
          <Car />
        </Physics>
        <Rig />
        {/* Built-in studio lighting for reflections: no HDR download. */}
        <Environment resolution={128} frames={1} environmentIntensity={0.28}>
          <Lightformer intensity={2} position={[0, 10, 0]} rotation-x={Math.PI / 2} scale={[40, 40, 1]} color="#fff4e0" />
          <Lightformer intensity={1.2} position={[-12, 4, -8]} scale={[20, 6, 1]} color="#ff9ac8" />
          <Lightformer intensity={1.2} position={[12, 4, 8]} scale={[20, 6, 1]} color="#9fd8ff" />
          <Lightformer intensity={0.6} position={[0, 2, 14]} scale={[30, 4, 1]} color="#ffffff" />
        </Environment>
        <Preload all />
        <Ready />
      </Suspense>
    </Canvas>
  );
}
