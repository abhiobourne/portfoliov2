"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { ROOM, BOARD, BOARD_Z } from "./constants";

const boardTopY = BOARD.centerY + BOARD.height / 2;
const LAMP_Z = BOARD_Z + 0.55;
const CABLE_TOP_Y = ROOM.height - 0.1;
const SHADE_Y = boardTopY + 0.65;
const BULB_Y = SHADE_Y - 0.22;

// A physical pendant lamp hanging in front of the board, with a real
// spotlight doing the actual illumination (not a CSS gradient standing in
// for it) — the board should visibly read as lamp-lit, edges falling dark.
// `on` toggles the bulb glow and the light sources only — the fixture itself
// (cable, shade, bulb) always stays visible, like a real lamp switched off.
export default function BoardLamp({ on }: { on: boolean }) {
  const light = useRef<THREE.SpotLight>(null);
  const target = useRef<THREE.Object3D>(null);

  useEffect(() => {
    // Re-run when `on` flips true, since the spotlight (and its default
    // target) remounts each time — otherwise it'd aim at the origin.
    if (light.current && target.current) {
      light.current.target = target.current;
    }
  }, [on]);

  return (
    <group position={[0, 0, LAMP_Z]}>
      {/* Cable */}
      <mesh position={[0, (CABLE_TOP_Y + SHADE_Y) / 2, 0]}>
        <cylinderGeometry args={[0.015, 0.015, Math.max(0.1, CABLE_TOP_Y - SHADE_Y), 8]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.6} metalness={0.4} />
      </mesh>

      {/* Ceiling mount */}
      <mesh position={[0, CABLE_TOP_Y, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.04, 16]} />
        <meshStandardMaterial color="#0d0c0a" roughness={0.7} metalness={0.3} />
      </mesh>

      {/* Shade: narrow top, flared open bottom */}
      <mesh position={[0, SHADE_Y, 0]}>
        <coneGeometry args={[0.55, 0.42, 32, 1, true]} />
        <meshStandardMaterial color="#171410" roughness={0.45} metalness={0.65} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, SHADE_Y + 0.2, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.1, 16]} />
        <meshStandardMaterial color="#171410" roughness={0.45} metalness={0.65} />
      </mesh>

      {/* Bulb — dark glass when switched off, warm and glowing when on */}
      <mesh position={[0, BULB_Y, 0]}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshStandardMaterial
          color={on ? "#fff3d0" : "#4a4238"}
          emissive={on ? "#ffcf80" : "#000000"}
          emissiveIntensity={on ? 3 : 0}
          toneMapped={false}
        />
      </mesh>

      {on && (
        <>
          <spotLight
            ref={light}
            position={[0, BULB_Y, 0]}
            angle={0.62}
            penumbra={0.55}
            intensity={140}
            distance={16}
            decay={1.6}
            color="#ffdba8"
            castShadow={false}
          />
          <pointLight position={[0, BULB_Y, 0]} intensity={2.5} distance={2.2} color="#ffcf80" decay={2} />
        </>
      )}
      <object3D ref={target} position={[0, BOARD.centerY, BOARD_Z - LAMP_Z]} />
    </group>
  );
}
