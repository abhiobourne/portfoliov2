"use client";

import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { KeyboardControls } from "@react-three/drei";
import Room from "./Room";
import Player from "./Player";
import Torch from "./Torch";
import BoardLamp from "./BoardLamp";
import CorkboardContent from "./CorkboardContent";
import { pointerState } from "./inputState";

const keyboardMap = [
  { name: "forward", keys: ["KeyW", "ArrowUp"] },
  { name: "backward", keys: ["KeyS", "ArrowDown"] },
  { name: "left", keys: ["KeyA", "ArrowLeft"] },
  { name: "right", keys: ["KeyD", "ArrowRight"] },
];

function ReadySignal({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady();
  }, [onReady]);
  return null;
}

function PointerTracker() {
  useEffect(() => {
    function handleMove(e: PointerEvent) {
      pointerState.ndcX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerState.ndcY = -(e.clientY / window.innerHeight) * 2 + 1;
    }
    window.addEventListener("pointermove", handleMove);
    return () => window.removeEventListener("pointermove", handleMove);
  }, []);
  return null;
}

export default function InvestigationRoom({
  onReady,
  tempLightsOn,
  lampOn,
  torchOn,
}: {
  onReady: () => void;
  tempLightsOn: boolean;
  lampOn: boolean;
  torchOn: boolean;
}) {
  return (
    <>
      <PointerTracker />
      <KeyboardControls map={keyboardMap}>
        <Canvas shadows={false} camera={{ fov: 55, near: 0.1, far: 30 }} className="fixed! inset-0">
          <color attach="background" args={["#020202"]} />
          <fog attach="fog" args={["#020202", 22, 40]} />

          {/* TEMP: whole-room fill light for working on geometry — toggle off
              once layout is settled to see the lamp-only look for real. */}
          {tempLightsOn && (
            <>
              <ambientLight intensity={3} />
              <hemisphereLight intensity={2.6} groundColor="#6b4d2e" color="#fff8e8" />
              <directionalLight position={[3, 8, 4]} intensity={1.5} />
              <directionalLight position={[-3, 6, -6]} intensity={1} />
            </>
          )}

          <Suspense fallback={null}>
            <Room />
            <BoardLamp on={lampOn} />
            <CorkboardContent tempLightsOn={tempLightsOn} lampOn={lampOn} torchOn={torchOn} />
            <ReadySignal onReady={onReady} />
          </Suspense>

          <Torch on={torchOn} />
          <Player />
        </Canvas>
      </KeyboardControls>
    </>
  );
}
