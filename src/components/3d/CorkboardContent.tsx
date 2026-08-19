"use client";

import { useEffect, useRef, useState } from "react";
import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BOARD, BOARD_Z } from "./constants";
import { SUMMARY, BACKGROUND, SKILLS, PROJECTS, CONTACT } from "@/data/resume";

const CONTENT_WIDTH = 1500;
// drei's <Html transform> scale prop isn't 1 world-unit-per-CSS-px — empirically
// it lands at world size = CONTENT_WIDTH * scale / ~40, so the *40 below is what
// makes the panel's on-screen size actually match BOARD.width.
const PANEL_SCALE = (BOARD.width / CONTENT_WIDTH) * 40;
const PX_PER_WORLD_UNIT = CONTENT_WIDTH / BOARD.width;
// Matches Torch.tsx's spotLight angle (0.5) / penumbra (0.6, ⇒ inner cone
// 0.2) exactly, so the DOM reveal's footprint scales with camera distance
// the same way the real WebGL cone does — it used to be a fixed pixel
// radius, correct at one distance and wrong at every other.
const TORCH_INNER_ANGLE = 0.2;
const TORCH_OUTER_ANGLE = 0.5;

const TOOL_COLORS: Record<string, string> = {
  "React.js": "#61dafb",
  "Next.js": "#a1a1aa",
  "Tailwind CSS": "#38bdf8",
  "Node.js": "#3c873a",
  NestJS: "#e0234e",
  "Express.js": "#d4d4d8",
  MongoDB: "#47a248",
  PostgreSQL: "#4f8fc0",
  Git: "#f05032",
  Docker: "#2496ed",
  Firebase: "#ffca28",
  OpenAI: "#e5e5e5",
  Vercel: "#e5e5e5",
};

type Pos = { x: number; y: number };
type ItemState = Pos & { width?: number; rotate?: number };
type DragHandlers = {
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => void;
};

const initialItems: Record<string, ItemState> = {
  experience: { x: 40, y: 200, width: 420, rotate: -0.5 },
  education: { x: 40, y: 424, width: 420, rotate: 0.5 },
  skills: { x: 40, y: 610, width: 420, rotate: -0.5 },
  alwaysLearning: { x: 40, y: 820, width: 190, rotate: -3 },
  alwaysBuilding: { x: 250, y: 820, width: 210, rotate: 2 },
  photo: { x: 585, y: 150, width: 330, rotate: -1 },
  softwareDevTag: { x: 660, y: 665, rotate: 2 },
  about: { x: 480, y: 733, width: 540, rotate: 0.3 },
  contact: { x: 480, y: 853, width: 540, rotate: -0.3 },
  project0: { x: 1040, y: 200, width: 420, rotate: -0.5 },
  project1: { x: 1040, y: 338, width: 420, rotate: 0.5 },
  project2: { x: 1040, y: 476, width: 420, rotate: -0.5 },
  arsenal: { x: 1040, y: 646, width: 420, rotate: 0.3 },
  moreEvidence: { x: 1040, y: 830, width: 420, rotate: -1 },
  directLine: { x: 480, y: 950, width: 250, rotate: -2 },
  network: { x: 750, y: 950, width: 270, rotate: 2 },
};

const initialPins: Record<string, Pos> = {
  photoPin: { x: 750, y: 148 },
  expPin: { x: 250, y: 197 },
  projectPin: { x: 1250, y: 197 },
  skillsPin: { x: 250, y: 754 },
  directLinePin: { x: 605, y: 950 },
  contactPin: { x: 750, y: 925 },
  networkPin: { x: 885, y: 950 },
};

const initialConnections: [string, string][] = [
  ["photoPin", "expPin"],
  ["photoPin", "projectPin"],
  ["skillsPin", "directLinePin"],
  ["contactPin", "networkPin"],
];

type DragState = {
  kind: "item" | "pin";
  id: string;
  startClientX: number;
  startClientY: number;
  startX: number;
  startY: number;
  moved: boolean;
};

// Module-scope so these keep a stable component identity across re-renders —
// defining them inside CorkboardContent would recreate them (and remount
// their DOM nodes) on every drag pointermove, breaking pointer capture.
function Doc({
  pos,
  tab,
  isDragging,
  handlers,
  className,
  style,
  children,
}: {
  pos: ItemState;
  tab?: string;
  isDragging: boolean;
  handlers: DragHandlers;
  className: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <div
      className="absolute select-none touch-none"
      style={{ left: pos.x, top: pos.y, zIndex: isDragging ? 80 : 20, cursor: isDragging ? "grabbing" : "grab" }}
      {...handlers}
    >
      {tab && (
        <div className="absolute -top-8 left-0 bg-[#d9d3c4] text-[#161105] font-mono text-[13px] font-bold uppercase tracking-widest px-4 py-1.5 shadow-[0_3px_5px_rgba(0,0,0,0.5)] -rotate-1 whitespace-nowrap">
          {tab}
        </div>
      )}
      <div
        className={className}
        style={{
          width: pos.width,
          transform: `rotate(${pos.rotate ?? 0}deg) ${isDragging ? "scale(1.03)" : "scale(1)"}`,
          boxShadow: isDragging ? "0 22px 34px rgba(0,0,0,0.75)" : undefined,
          transition: isDragging ? "none" : "transform 120ms ease, box-shadow 120ms ease",
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
}

function PinDot({ pos, selected, handlers }: { pos: Pos; selected: boolean; handlers: DragHandlers }) {
  return (
    <div
      {...handlers}
      className={`absolute w-4 h-4 rounded-full border shadow-[0_2px_3px_rgba(0,0,0,0.6)] z-40 cursor-pointer touch-none transition-transform ${
        selected ? "bg-yellow-400 border-yellow-700 scale-125" : "bg-red-600 border-red-900"
      }`}
      style={{ left: pos.x - 8, top: pos.y - 8 }}
      title="Drag to move · click a pin then another to connect"
    />
  );
}

export default function CorkboardContent({
  tempLightsOn,
  lampOn,
  torchOn,
}: {
  tempLightsOn: boolean;
  lampOn: boolean;
  torchOn: boolean;
}) {
  const featured = PROJECTS.slice(0, 3);
  const tools = Object.values(SKILLS).flat();

  const panelRef = useRef<HTMLDivElement>(null);
  const torchGlowRef = useRef<HTMLDivElement>(null);
  const darknessRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const [items, setItems] = useState(initialItems);
  const [pins, setPins] = useState(initialPins);
  const [connections, setConnections] = useState(initialConnections);
  const [connectFrom, setConnectFrom] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  // The board's content is real DOM (`<Html>`), so no WebGL light can touch
  // it. pointermove just records where the cursor is (cheap); a useFrame
  // below does the actual styling every frame, because the reveal's radius
  // has to track live camera distance (see TORCH_INNER_ANGLE/OUTER_ANGLE
  // above) — a fixed pixel radius only looked right at one specific zoom
  // level and was clearly too small/big at every other distance.
  const lastLocal = useRef({ x: CONTENT_WIDTH / 2, y: 500 });
  const boardCenter = useRef(new THREE.Vector3(0, BOARD.centerY, BOARD_Z));
  const { camera } = useThree();

  useEffect(() => {
    function handleMove(e: PointerEvent) {
      const rect = panelRef.current?.getBoundingClientRect();
      if (!rect || !rect.width) return;
      const scale = rect.width / CONTENT_WIDTH;
      lastLocal.current = { x: (e.clientX - rect.left) / scale, y: (e.clientY - rect.top) / scale };
    }
    window.addEventListener("pointermove", handleMove);
    return () => window.removeEventListener("pointermove", handleMove);
  }, []);

  useEffect(() => {
    if (!torchOn && torchGlowRef.current && darknessRef.current) {
      torchGlowRef.current.style.background = "transparent";
      darknessRef.current.style.maskImage = "none";
      darknessRef.current.style.webkitMaskImage = "none";
    }
  }, [torchOn]);

  useFrame(() => {
    if (!torchOn || !torchGlowRef.current || !darknessRef.current) return;
    const dist = camera.position.distanceTo(boardCenter.current);
    const innerPx = dist * Math.tan(TORCH_INNER_ANGLE) * PX_PER_WORLD_UNIT;
    const outerPx = dist * Math.tan(TORCH_OUTER_ANGLE) * PX_PER_WORLD_UNIT;
    const innerPct = (innerPx / outerPx) * 100;
    const { x, y } = lastLocal.current;

    torchGlowRef.current.style.background = `radial-gradient(circle ${outerPx}px at ${x}px ${y}px, rgba(255,251,244,0.9) 0%, rgba(255,248,235,0.5) ${innerPct}%, rgba(255,244,222,0.22) 45%, rgba(255,238,210,0.08) 70%, transparent 92%)`;
    const cutout = `radial-gradient(circle ${outerPx}px at ${x}px ${y}px, transparent 0%, transparent ${innerPct}%, rgba(0,0,0,0.5) 45%, rgba(0,0,0,0.85) 70%, black 100%)`;
    darknessRef.current.style.maskImage = cutout;
    darknessRef.current.style.webkitMaskImage = cutout;
  });

  function getScale() {
    const rect = panelRef.current?.getBoundingClientRect();
    return rect && rect.width ? rect.width / CONTENT_WIDTH : 1;
  }

  function handlePinClick(id: string) {
    setConnectFrom((prev) => {
      if (!prev) return id;
      if (prev === id) return null;
      setConnections((conns) => {
        const exists = conns.some(([a, b]) => (a === prev && b === id) || (a === id && b === prev));
        return exists ? conns : [...conns, [prev, id]];
      });
      return null;
    });
  }

  function removeConnection(index: number) {
    setConnections((conns) => conns.filter((_, i) => i !== index));
  }

  function dragHandlers(kind: "item" | "pin", id: string): DragHandlers {
    return {
      onPointerDown: (e) => {
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        const pos = kind === "item" ? items[id] : pins[id];
        dragRef.current = {
          kind,
          id,
          startClientX: e.clientX,
          startClientY: e.clientY,
          startX: pos.x,
          startY: pos.y,
          moved: false,
        };
        setDraggingId(id);
      },
      onPointerMove: (e) => {
        const drag = dragRef.current;
        if (!drag || drag.id !== id) return;
        const scale = getScale();
        const dx = (e.clientX - drag.startClientX) / scale;
        const dy = (e.clientY - drag.startClientY) / scale;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) drag.moved = true;
        const nx = drag.startX + dx;
        const ny = drag.startY + dy;
        if (kind === "item") {
          setItems((prev) => ({ ...prev, [id]: { ...prev[id], x: nx, y: ny } }));
        } else {
          setPins((prev) => ({ ...prev, [id]: { x: nx, y: ny } }));
        }
      },
      onPointerUp: (e) => {
        const drag = dragRef.current;
        if (!drag || drag.id !== id) return;
        e.currentTarget.releasePointerCapture(e.pointerId);
        if (kind === "pin" && !drag.moved) handlePinClick(id);
        dragRef.current = null;
        setDraggingId(null);
      },
    };
  }

  return (
    <group position={[0, BOARD.centerY, BOARD_Z]}>
      <Html transform occlude="blending" position={[0, 0, 0.09]} scale={PANEL_SCALE} style={{ pointerEvents: "auto" }}>
        <div
          ref={panelRef}
          className="relative border-2 border-black/60"
          style={{
            width: CONTENT_WIDTH,
            minHeight: 1060,
            fontFamily: "var(--font-geist-sans)",
            backgroundColor: "#c9a876",
            backgroundImage:
              "radial-gradient(circle at 50% 8%, rgba(255,214,140,0.08) 0%, transparent 45%), radial-gradient(circle at 50% 100%, rgba(0,0,0,0.6) 0%, transparent 60%), url('/textures/cork-color.webp')",
            backgroundSize: "auto, auto, 480px 480px",
            backgroundRepeat: "no-repeat, no-repeat, repeat",
          }}
        >
          {/* Hanging lamp glow and the matching darkness vignette below both
              share one center/radius (roughly the spotlight's real target —
              the board's vertical middle, not its top edge) and a soft,
              gradual falloff, so the lit "circle" reads as one continuous
              pool that happens to cross the frame boundary — not a bright
              patch on the wall that stops dead where the board starts. */}
          {/* Warm-white, not amber — a real bulb reads closer to white with
              only a slight warmth, and "soft-light" blending brightens the
              cork's own texture/grain instead of painting a flat tinted
              disc over it, which is what made this look like a fake CSS
              gradient next to the real WebGL light on the wall. */}
          {lampOn && (
            <div
              className="absolute left-1/2 -translate-x-1/2 top-0 w-275 h-190 pointer-events-none z-20"
              style={{
                background:
                  "radial-gradient(ellipse 780px 680px at 50% 30%, rgba(255,250,240,0.95) 0%, rgba(255,245,228,0.6) 28%, rgba(255,238,212,0.32) 52%, rgba(255,230,200,0.12) 74%, transparent 92%)",
                mixBlendMode: "soft-light",
              }}
            />
          )}

          {/* Darkness overlay reacting to the same light toggles as the 3D
              scene: fully lit → invisible; lamp-only → vignette pool around
              the lamp; neither → the board goes essentially dark. */}
          {!tempLightsOn && (
            <div
              ref={darknessRef}
              className="absolute inset-0 pointer-events-none z-65"
              style={{
                background: lampOn
                  ? "radial-gradient(ellipse 780px 680px at 50% 30%, transparent 0%, transparent 30%, rgba(5,3,0,0.28) 62%, rgba(3,2,0,0.55) 85%, rgba(2,1,0,0.72) 100%)"
                  : "rgba(2,1,0,0.96)",
                maskSize: "100% 100%",
                WebkitMaskSize: "100% 100%",
              }}
            />
          )}

          {/* Cursor-synced torch glow — the actual "reveal through darkness"
              is the mask cutout on the darkness overlay below; this layer
              just adds the same soft-light warm highlight the lamp uses,
              so the torch's beam feels like the same physical light, not a
              differently-rendered effect. Still stacked above the darkness
              overlay so its highlight also softens that mask edge a little. */}
          <div ref={torchGlowRef} className="absolute inset-0 pointer-events-none z-68" style={{ mixBlendMode: "soft-light" }} />

          {/* Interaction hint */}
          <div className="absolute right-3 top-3 z-30 font-mono text-[10px] uppercase tracking-widest text-white/35 pointer-events-none">
            Drag pins &amp; papers · click two pins to connect · click a string to cut it
          </div>

          {/* Tagline tape note */}
          <div className="absolute left-1/2 -translate-x-1/2 top-[62px] w-[400px] bg-[#e9e2cf] text-[#161105] px-6 py-3 text-center shadow-[0_6px_12px_rgba(0,0,0,0.5)] rotate-[-1deg] z-20 pointer-events-none">
            <div className="font-mono text-[15px] font-black uppercase tracking-[0.15em]">
              Building &bull; Solving &bull; Shipping
            </div>
            <div className="font-serif text-[12px] italic opacity-70 mt-1">
              Clean code. Scalable solutions. Real impact.
            </div>
          </div>

          {/* Red string overlay */}
          <svg className="absolute inset-0 w-full h-full z-10 overflow-visible" viewBox={`0 0 ${CONTENT_WIDTH} 1060`}>
            {connections.map(([aId, bId], i) => {
              const a = pins[aId];
              const b = pins[bId];
              if (!a || !b) return null;
              const midX = (a.x + b.x) / 2;
              const bendY = Math.min(a.y, b.y) - 40;
              const d = `M ${a.x} ${a.y} Q ${midX} ${bendY}, ${b.x} ${b.y}`;
              return (
                <g key={`${aId}-${bId}-${i}`} style={{ cursor: "pointer" }} onClick={() => removeConnection(i)}>
                  <path d={d} fill="none" stroke="transparent" strokeWidth={16} />
                  <path d={d} fill="none" stroke="#c0201f" strokeWidth={2.5} strokeDasharray="10 5" opacity={0.85} />
                </g>
              );
            })}
          </svg>

          {/* LEFT COLUMN */}
          <Doc pos={items.experience} tab="Experience" isDragging={draggingId === "experience"} handlers={dragHandlers("item", "experience")} className="bg-[#1c1a17] border border-white/10 p-4 text-[#e9e4d8]" style={{ boxShadow: "0 10px 20px rgba(0,0,0,0.6)" }}>
            <div className="font-mono text-[11px] uppercase tracking-widest text-amber-500 font-bold">{BACKGROUND.work.role}</div>
            <div className="font-serif font-bold text-[17px] mt-0.5">{BACKGROUND.work.org}</div>
            <div className="font-mono text-[11px] uppercase tracking-widest opacity-60 mb-2">{BACKGROUND.work.period}</div>
            <p className="text-[13px] leading-snug opacity-90 border-l-2 border-red-700 pl-3">{BACKGROUND.work.detail}</p>
          </Doc>

          <Doc pos={items.education} tab="Education" isDragging={draggingId === "education"} handlers={dragHandlers("item", "education")} className="bg-[#1c1a17] border border-white/10 p-4 text-[#e9e4d8]" style={{ boxShadow: "0 10px 20px rgba(0,0,0,0.6)" }}>
            {BACKGROUND.education.map((e) => (
              <div key={e.org} className="mb-2 last:mb-0">
                <div className="font-serif font-bold text-[15px]">{e.org}</div>
                <div className="font-mono text-[11px] uppercase tracking-widest opacity-60">{e.detail}</div>
              </div>
            ))}
          </Doc>

          <Doc pos={items.skills} tab="Skills" isDragging={draggingId === "skills"} handlers={dragHandlers("item", "skills")} className="bg-[#1c1a17] border border-white/10 p-4 text-[#e9e4d8]" style={{ boxShadow: "0 10px 20px rgba(0,0,0,0.6)" }}>
            {Object.entries(SKILLS).map(([cat, skillItems]) => (
              <div key={cat} className="mb-2 last:mb-0 text-[13px]">
                <span className="font-mono text-[10px] uppercase tracking-widest text-amber-500 mr-2">{cat}:</span>
                {skillItems.join(", ")}
              </div>
            ))}
          </Doc>

          <Doc pos={items.alwaysLearning} isDragging={draggingId === "alwaysLearning"} handlers={dragHandlers("item", "alwaysLearning")} className="bg-[#e8de3a] text-[#161105] font-bold px-4 py-3 text-[16px]" style={{ boxShadow: "0 5px 10px rgba(0,0,0,0.5)", fontFamily: "var(--font-handwriting), cursive" }}>
            Always Learning
          </Doc>
          <Doc pos={items.alwaysBuilding} isDragging={draggingId === "alwaysBuilding"} handlers={dragHandlers("item", "alwaysBuilding")} className="bg-[#e8de3a] text-[#161105] font-bold px-4 py-3 text-[16px]" style={{ boxShadow: "0 5px 10px rgba(0,0,0,0.5)", fontFamily: "var(--font-handwriting), cursive" }}>
            Always Building
          </Doc>

          {/* CENTER COLUMN */}
          <Doc pos={items.photo} isDragging={draggingId === "photo"} handlers={dragHandlers("item", "photo")} className="bg-[#f4f1ea] p-3 pb-10" style={{ boxShadow: "0 14px 26px rgba(0,0,0,0.7)" }}>
            <div className="w-full aspect-[3/4] bg-black overflow-hidden border border-black/20">
              <img src="/pp.jpg" alt="Jatin Jadon" className="w-full h-full object-cover grayscale contrast-125" draggable={false} />
            </div>
            <div className="text-center text-[26px] text-black/90 font-bold mt-2" style={{ fontFamily: "var(--font-handwriting), cursive" }}>
              Jatin Jadon
            </div>
          </Doc>

          <Doc pos={items.softwareDevTag} isDragging={draggingId === "softwareDevTag"} handlers={dragHandlers("item", "softwareDevTag")} className="bg-yellow-400 text-black font-mono text-[12px] font-bold uppercase tracking-widest px-4 py-1.5" style={{ boxShadow: "0 3px 6px rgba(0,0,0,0.5)" }}>
            Software Developer
          </Doc>

          <Doc pos={items.about} tab="About Me" isDragging={draggingId === "about"} handlers={dragHandlers("item", "about")} className="bg-[#1c1a17] border border-white/10 p-4 text-[#e9e4d8]" style={{ boxShadow: "0 10px 20px rgba(0,0,0,0.6)" }}>
            <p className="text-[14px] leading-relaxed opacity-90">{SUMMARY}</p>
          </Doc>

          <Doc pos={items.contact} tab="Contact" isDragging={draggingId === "contact"} handlers={dragHandlers("item", "contact")} className="bg-[#1c1a17] border border-white/10 p-4 text-[#e9e4d8]" style={{ boxShadow: "0 10px 20px rgba(0,0,0,0.6)" }}>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[13px]">
              <div className="text-blue-300">{CONTACT.email}</div>
              <div>{CONTACT.phone}</div>
              <div>Mohali, Punjab, India</div>
              <div className="text-blue-300">{CONTACT.github.label}</div>
              <div className="text-blue-300 col-span-2">{CONTACT.linkedin.label}</div>
            </div>
          </Doc>

          {/* RIGHT COLUMN */}
          {featured.map((p, i) => (
            <Doc
              key={p.title}
              pos={items[`project${i}`]}
              tab={i === 0 ? "Projects" : undefined}
              isDragging={draggingId === `project${i}`}
              handlers={dragHandlers("item", `project${i}`)}
              className="bg-[#1c1a17] border border-white/10 p-4 text-[#e9e4d8]"
              style={{ boxShadow: "0 10px 20px rgba(0,0,0,0.6)" }}
            >
              <div className="flex gap-3">
                <div className="flex-1 min-w-0">
                  <div className="font-serif font-bold text-[16px] uppercase leading-tight">{p.title}</div>
                  <div className="font-mono text-[10px] uppercase tracking-widest opacity-60 mb-1">
                    {p.date} &middot; {p.link}
                  </div>
                  <p className="text-[12px] leading-snug opacity-90">{p.points[0]}</p>
                </div>
                <div className="w-20 h-20 shrink-0 bg-[#0c0b09] border border-white/10 overflow-hidden rotate-2" style={{ boxShadow: "0 4px 8px rgba(0,0,0,0.5)" }}>
                  <img src={p.imgPath} alt={p.title} className="w-full h-full object-cover" draggable={false} />
                </div>
              </div>
            </Doc>
          ))}

          <Doc pos={items.arsenal} tab="Arsenal & Tooling" isDragging={draggingId === "arsenal"} handlers={dragHandlers("item", "arsenal")} className="bg-[#1c1a17] border border-white/10 p-4 text-[#e9e4d8]" style={{ boxShadow: "0 10px 20px rgba(0,0,0,0.6)" }}>
            <div className="flex flex-wrap gap-2">
              {tools.map((tool) => (
                <div key={tool} className="flex items-center gap-1.5 bg-black/30 border border-white/10 px-2.5 py-1.5">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: TOOL_COLORS[tool] ?? "#e5e5e5" }} />
                  <span className="font-mono text-[11px] uppercase tracking-wide">{tool}</span>
                </div>
              ))}
            </div>
          </Doc>

          <Doc pos={items.moreEvidence} isDragging={draggingId === "moreEvidence"} handlers={dragHandlers("item", "moreEvidence")} className="bg-[#e9e2cf] text-[#161105] px-4 py-3" style={{ boxShadow: "0 5px 10px rgba(0,0,0,0.5)" }}>
            <div className="font-mono text-[10px] uppercase tracking-widest text-red-700 mb-1">More evidence</div>
            <p className="text-[13px] leading-snug">
              The full case file — every project, every detail — is on record at <span className="font-bold text-blue-800">/board</span>.
            </p>
          </Doc>

          {/* BOTTOM STICKY NOTES */}
          <Doc pos={items.directLine} isDragging={draggingId === "directLine"} handlers={dragHandlers("item", "directLine")} className="bg-[#e9e2cf] text-[#161105] p-4" style={{ boxShadow: "0 6px 12px rgba(0,0,0,0.5)" }}>
            <div className="font-mono text-[11px] font-bold uppercase tracking-widest mb-1">Direct Line</div>
            <div className="text-[13px]">{CONTACT.email}</div>
            <div className="text-[13px]">{CONTACT.phone}</div>
          </Doc>
          <Doc pos={items.network} isDragging={draggingId === "network"} handlers={dragHandlers("item", "network")} className="bg-[#e9e2cf] text-[#161105] p-4" style={{ boxShadow: "0 6px 12px rgba(0,0,0,0.5)" }}>
            <div className="font-mono text-[11px] font-bold uppercase tracking-widest mb-1">Network</div>
            <div className="text-[13px]">{CONTACT.github.label}</div>
            <div className="text-[13px]">{CONTACT.linkedin.label}</div>
          </Doc>

          {Object.keys(pins).map((id) => (
            <PinDot key={id} pos={pins[id]} selected={connectFrom === id} handlers={dragHandlers("pin", id)} />
          ))}
        </div>
      </Html>
    </group>
  );
}
