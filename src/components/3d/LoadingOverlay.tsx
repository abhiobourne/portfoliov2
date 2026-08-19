"use client";

export default function LoadingOverlay({ visible }: { visible: boolean }) {
  if (!visible) return null;

  return (
    <div className="absolute inset-0 z-160 flex flex-col items-center justify-center bg-black text-amber-100/80 font-mono text-xs uppercase tracking-widest gap-4">
      <div>Loading the room...</div>
      <div className="w-56 h-0.75 bg-white/10 overflow-hidden">
        <div className="h-full w-1/3 bg-amber-200/70 animate-pulse" />
      </div>
    </div>
  );
}
