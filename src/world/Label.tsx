"use client";
import { Suspense, type ComponentProps } from "react";
import { Text } from "@react-three/drei";

// drei's <Text> suspends while its font loads. Giving each label its own
// boundary stops that from un-mounting the physics world (and the floor).
export function Label(props: ComponentProps<typeof Text>) {
  return (
    <Suspense fallback={null}>
      <Text {...props} />
    </Suspense>
  );
}
