"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import LoadingOverlay from "./LoadingOverlay";

const InvestigationRoom = dynamic(() => import("./InvestigationRoom"), { ssr: false });

export default function RootExperience() {
  const [ready, setReady] = useState(false);
  const [tempLightsOn, setTempLightsOn] = useState(true);
  const [lampOn, setLampOn] = useState(true);
  const [torchOn, setTorchOn] = useState(true);
  const onReady = useCallback(() => setReady(true), []);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      <InvestigationRoom onReady={onReady} tempLightsOn={tempLightsOn} lampOn={lampOn} torchOn={torchOn} />

      <LoadingOverlay visible={!ready} />

      <a
        href="/board"
        className="fixed top-4 left-4 z-200 font-mono text-[11px] uppercase tracking-widest text-white/70 bg-black/60 border border-white/20 px-3 py-2 hover:text-white hover:border-white/50 transition-colors backdrop-blur-sm"
      >
        Skip to readable resume →
      </a>

      <div className="fixed top-4 right-4 z-200 flex gap-2">
        <button
          onClick={() => setTempLightsOn((v) => !v)}
          className="pointer-events-auto font-mono text-[11px] uppercase tracking-widest text-white/70 bg-black/60 border border-white/20 px-3 py-2 hover:text-white hover:border-white/50 transition-colors backdrop-blur-sm"
        >
          Temp lights: {tempLightsOn ? "On" : "Off"}
        </button>
        <button
          onClick={() => setLampOn((v) => !v)}
          className="pointer-events-auto font-mono text-[11px] uppercase tracking-widest text-white/70 bg-black/60 border border-white/20 px-3 py-2 hover:text-white hover:border-white/50 transition-colors backdrop-blur-sm"
        >
          Lamp: {lampOn ? "On" : "Off"}
        </button>
        <button
          onClick={() => setTorchOn((v) => !v)}
          className="pointer-events-auto font-mono text-[11px] uppercase tracking-widest text-white/70 bg-black/60 border border-white/20 px-3 py-2 hover:text-white hover:border-white/50 transition-colors backdrop-blur-sm"
        >
          Torch: {torchOn ? "On" : "Off"}
        </button>
      </div>
    </div>
  );
}
