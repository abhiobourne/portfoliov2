"use client";

import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { ROOM, BOARD, BOARD_Z, FRAME_WIDTH, FRAME_DEPTH } from "./constants";

function useTiledTexture(path: string, repeatX: number, repeatY: number) {
  const texture = useTexture(path);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function Walls() {
  // Real CC0 photographic materials (ambientCG — see public/investigation-board/ASSET-LICENSES.md)
  // rather than a single generic wood texture reused everywhere: dark parquet
  // for the floor, mottled plaster for the walls.
  const floorWood = useTiledTexture("/textures/floor-wood.webp", ROOM.width / 3, ROOM.depth / 3);
  const wallPlaster = useTiledTexture("/textures/wall-plaster.webp", ROOM.width / 4, ROOM.height / 4);
  const wallPlasterSide = useTiledTexture("/textures/wall-plaster.webp", ROOM.depth / 4, ROOM.height / 4);

  const halfW = ROOM.width / 2;
  const halfH = ROOM.height / 2;
  const halfD = ROOM.depth / 2;

  return (
    <group>
      {/* Floor — dark parquet plank */}
      {/* TEMP colors: brightened so the room reads clearly while we work on
          layout — pull these back toward the darker originals later. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[ROOM.width, ROOM.depth]} />
        <meshStandardMaterial map={floorWood} roughness={0.85} color="#c9a878" />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM.height, 0]}>
        <planeGeometry args={[ROOM.width, ROOM.depth]} />
        <meshStandardMaterial color="#5a5148" roughness={1} />
      </mesh>

      {/* Back wall (behind the board) — mottled dark plaster */}
      <mesh position={[0, halfH, -halfD]} receiveShadow>
        <planeGeometry args={[ROOM.width, ROOM.height]} />
        <meshStandardMaterial map={wallPlaster} roughness={0.98} color="#c4b89c" />
      </mesh>

      {/* Front wall (behind spawn) */}
      <mesh position={[0, halfH, halfD]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[ROOM.width, ROOM.height]} />
        <meshStandardMaterial map={wallPlaster} roughness={0.98} color="#a89a7c" />
      </mesh>

      {/* Left wall */}
      <mesh position={[-halfW, halfH, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[ROOM.depth, ROOM.height]} />
        <meshStandardMaterial map={wallPlasterSide} roughness={0.98} color="#c4b89c" />
      </mesh>

      {/* Right wall */}
      <mesh position={[halfW, halfH, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[ROOM.depth, ROOM.height]} />
        <meshStandardMaterial map={wallPlasterSide} roughness={0.98} color="#c4b89c" />
      </mesh>
    </group>
  );
}

function Corkboard() {
  // Cork001 and Wood027 from ambientCG (CC0) — see
  // public/investigation-board/ASSET-LICENSES.md
  const corkColor = useTiledTexture("/textures/cork-color.webp", BOARD.width / 3, BOARD.height / 3);
  const frameWood = useTiledTexture("/textures/wood-color.webp", (BOARD.width + FRAME_WIDTH * 2) / 2, 1);

  const halfW = BOARD.width / 2;
  const halfH = BOARD.height / 2;
  const outerW = BOARD.width + FRAME_WIDTH * 2;
  const outerH = BOARD.height + FRAME_WIDTH * 2;
  const frameMat = (
    <meshStandardMaterial map={frameWood} roughness={0.5} metalness={0.08} color="#b0885c" />
  );

  return (
    <group position={[0, BOARD.centerY, BOARD_Z]}>
      {/* Mitered wood frame — four bars around the cork, proud of the wall
          (spans local z 0 to FRAME_DEPTH) so the cork sits visibly recessed
          inside it, real picture-frame relief rather than a flat border. */}
      <mesh position={[0, halfH + FRAME_WIDTH / 2, FRAME_DEPTH / 2]} castShadow>
        <boxGeometry args={[outerW, FRAME_WIDTH, FRAME_DEPTH]} />
        {frameMat}
      </mesh>
      <mesh position={[0, -halfH - FRAME_WIDTH / 2, FRAME_DEPTH / 2]} castShadow>
        <boxGeometry args={[outerW, FRAME_WIDTH, FRAME_DEPTH]} />
        {frameMat}
      </mesh>
      <mesh position={[-halfW - FRAME_WIDTH / 2, 0, FRAME_DEPTH / 2]} castShadow>
        <boxGeometry args={[FRAME_WIDTH, outerH, FRAME_DEPTH]} />
        {frameMat}
      </mesh>
      <mesh position={[halfW + FRAME_WIDTH / 2, 0, FRAME_DEPTH / 2]} castShadow>
        <boxGeometry args={[FRAME_WIDTH, outerH, FRAME_DEPTH]} />
        {frameMat}
      </mesh>

      {/* Cork surface, recessed behind the frame's front face — darkened
          toward charcoal/brown rather than the raw texture's bright orange */}
      <mesh position={[0, 0, FRAME_DEPTH * 0.35]} receiveShadow>
        <planeGeometry args={[BOARD.width, BOARD.height]} />
        <meshStandardMaterial map={corkColor} roughness={1} color="#6e5138" />
      </mesh>
    </group>
  );
}

export default function Room() {
  return (
    <>
      <Walls />
      <Corkboard />
    </>
  );
}
