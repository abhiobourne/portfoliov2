# Investigation Board — Asset Licenses

All textures below are sourced from [ambientCG](https://ambientcg.com/), which
publishes every asset under **CC0 1.0 (Public Domain)** — free for commercial
and non-commercial use, no attribution required. Downloaded as the 1K JPG
package for each asset, converted to WebP, and placed in `public/textures/`
(kept alongside the app's other static assets rather than duplicated here).

## Cork003 — board surface
- Source: https://ambientcg.com/view?id=Cork003
- License: CC0 1.0 (Public Domain) — ambientCG
- File: `public/textures/cork-color.webp`
- Used for: the corkboard surface (`src/components/3d/Room.tsx`, `Corkboard`),
  tinted dark brown/charcoal in the material rather than the texture's native
  color. Replaced Cork001 (still CC0/ambientCG) — Cork001's grain was too
  uniform/granular and read as a synthetic repeat; Cork003 is a real office
  corkboard photo scan with organic fiber variation.

## Wood027 — frame + board readable page
- Source: https://ambientcg.com/view?id=Wood027
- License: CC0 1.0 (Public Domain) — ambientCG
- File: `public/textures/wood-color.webp`
- Used for: the corkboard's mitered wood frame (`Room.tsx`, `Corkboard`) and
  the `/board` readable-resume page's wood accents (`src/app/board/page.tsx`).

## Concrete012 — walls
- Source: https://ambientcg.com/view?id=Concrete012
- License: CC0 1.0 (Public Domain) — ambientCG
- File: `public/textures/wall-plaster.webp`
- Used for: all four room walls (`Room.tsx`, `Walls`) — mottled dark plaster,
  replacing a wood texture that was previously reused for the walls too.

## WoodFloor008 — floor
- Source: https://ambientcg.com/view?id=WoodFloor008
- License: CC0 1.0 (Public Domain) — ambientCG
- File: `public/textures/floor-wood.webp`
- Used for: the room floor (`Room.tsx`, `Walls`) — dark parquet planks.

## Flashlight-Hand Painted-Free — held flashlight model
- Source: https://sketchfab.com/3d-models/flashlight-hand-painted-free-0b74976ebe7d4b2984a4f4819cf194d3
- Author: Wonderful Optics Workshop (https://sketchfab.com/VertexVendingMachine)
- License: **CC-BY-4.0** (http://creativecommons.org/licenses/by/4.0/) — unlike
  the CC0 textures above, this one legally **requires visible attribution**
  wherever the model is used. That attribution does not currently exist
  anywhere on the site — see the integration report for this gap.
- File: `public/models/flashlight-hand_painted-free.glb` (as provided; not
  renamed to match the `/models/flashlight-hand.glb` path referenced in the
  integration brief — do not move it without also updating the `MODEL_PATH`
  constant in `src/components/3d/Torch.tsx`).
- Used for: the handheld flashlight rig (`Torch.tsx`). **Contains no hand
  mesh** despite the title/filename — all 5 meshes/materials are flashlight
  parts (body, glass lens, grip barrel, an orange accent, a black cap),
  confirmed by extracting and inspecting the GLB's embedded textures
  directly. "Hand Painted" in the title describes the texture art style
  (hand-painted, not photogrammetry/PBR-scanned), not included geometry.

---

Pre-existing assets not sourced in this pass (kept as-is):
- `public/textures/cork-ao.webp`, `public/textures/wood-ao.webp` — ambient
  occlusion overlays used on the `/board` readable-resume page.
- `public/textures/paper-color.webp` — paper texture, origin predates this
  log; re-verify its license before the paper/tape/pin asset pass (Milestone 2).
