"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { BOARD_Z } from "./constants";
import { pointerState } from "./inputState";

const MODEL_PATH = "/models/flashlight-hand_painted-free.glb";
useGLTF.preload(MODEL_PATH);

// Lens position within the rig's local space, derived from the GLB's own
// "Glass" mesh bounding box (not eyeballed) — see the integration report
// for the full derivation from the raw bounding-box numbers.
const LENS_LOCAL_POS = new THREE.Vector3(0, 0, -0.3);

function useGlowTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.35, "rgba(255,244,224,0.5)");
    grad.addColorStop(1, "rgba(255,244,224,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);
}

// Normalized so the model's largest dimension becomes this many world units
// (the GLB's authored scale is arbitrary — inspected via the raw bounding
// box, min/max ~[-1.5,-6.7,-0.6] to [-0.03,2.1,0.93] — rather than guessed).
// At 55° FOV, the visible frustum height at HELD_OFFSET's distance (0.62)
// is ~0.65 units — 0.3 keeps the flashlight well under half that, sized
// like a corner HUD prop instead of swallowing the frame.
const TARGET_SIZE = 0.3;

// Camera-local position for the rig (right, down, forward) — the rig is a
// real child of the camera object (not copied every frame), so this is a
// constant local offset, not a world-space computation.
const HELD_OFFSET = new THREE.Vector3(0.32, -0.22, -0.62);

const YAW_LIMIT = THREE.MathUtils.degToRad(52);
const PITCH_LIMIT = THREE.MathUtils.degToRad(30);
const DAMP_SPEED = 7; // higher = snappier follow, lower = floatier

function useFlashlightModel(on: boolean) {
  const { scene } = useGLTF(MODEL_PATH);

  return useMemo(() => {
    const root = scene.clone(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = TARGET_SIZE / maxDim;

    root.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.castShadow = false;
      child.receiveShadow = false;
      if (!child.material) return;
      // Clone so we're not mutating the cached asset shared by useGLTF.
      const mat = (child.material as THREE.MeshStandardMaterial).clone();
      child.material = mat;

      // The GLB ships with real baked textures per material slot (not flat
      // clay-gray) — see ASSET-LICENSES.md. Both "Material.001" (small trim,
      // 301 verts) and the un-suffixed "...Diffuse_Color" (the big 3588-vert
      // mesh — the main barrel/grip body, confirmed by extracting its actual
      // texture: black with grip-ridge line art, not skin) came in at
      // metalness 0; push those toward brushed metal. The glass gets its
      // emissive toggle; the orange accent/button and the small black cap
      // are left as authored — already the right call for plastic/rubber.
      if (mat.name === "Material.001" || mat.name.endsWith("Diffuse_Color")) {
        mat.metalness = 0.55;
        mat.roughness = Math.min(mat.roughness, 0.45);
      } else if (mat.name.toLowerCase().includes("glass")) {
        mat.emissiveIntensity = on ? 2.4 : 0;
        mat.toneMapped = false;
      }
      mat.needsUpdate = true;
    });

    // Recenter so the grip end (bounding-box min-Y — the model extends
    // toward +Y from there in its authored space) sits at the local origin,
    // then fix orientation: the GLB's light-emitting end points along local
    // +Y, but "forward" for the rig is -Z, so rotate -90° about X.
    const wrapper = new THREE.Group();
    root.position.set(-center.x, -box.min.y, -center.z);
    wrapper.add(root);
    wrapper.scale.setScalar(scale);
    wrapper.rotation.x = -Math.PI / 2;
    return wrapper;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);
}

// A handheld flashlight rig: a real child of the camera (so it inherits
// position/look for free), with its own damped, clamped local rotation on
// top so it tracks the cursor's aim point without snapping or swinging
// through unnaturally wide angles. `on` toggles the spotlight and the lens
// emissive only — the model itself (like the ceiling lamp) always stays
// visible, switched off. NOTE: the GLB (see integration report) turned out
// to be flashlight-only, no hand mesh — there is no hand to hold it or move
// with it here, despite the filename.
export default function Torch({ on }: { on: boolean }) {
  const { camera, scene } = useThree();
  const model = useFlashlightModel(on);
  const glowTex = useGlowTexture();

  const rig = useRef<THREE.Group>(null!);
  const light = useRef<THREE.SpotLight>(null);
  const target = useRef<THREE.Object3D>(null);

  const raycaster = useRef(new THREE.Raycaster());
  const plane = useRef(new THREE.Plane(new THREE.Vector3(0, 0, 1), -BOARD_Z));
  const hit = useRef(new THREE.Vector3());
  const ndc = useRef(new THREE.Vector2());
  const worldDir = useRef(new THREE.Vector3());
  const camQuatInv = useRef(new THREE.Quaternion());
  const localDir = useRef(new THREE.Vector3());
  const lensWorldPos = useRef(new THREE.Vector3());
  const currentYaw = useRef(0);
  const currentPitch = useRef(0);

  // Parent the rig to the camera once — this is the literal
  // Camera → FlashlightRig hierarchy, not a per-frame position copy.
  // R3F's default camera isn't itself a member of the scene graph, so
  // anything parented to it silently never gets rendered unless the camera
  // is added to the scene first.
  useEffect(() => {
    const group = rig.current;
    if (!camera.parent) scene.add(camera);
    camera.add(group);
    return () => {
      camera.remove(group);
    };
  }, [camera, scene]);

  useFrame((_, delta) => {
    ndc.current.set(pointerState.ndcX, pointerState.ndcY);
    raycaster.current.setFromCamera(ndc.current, camera);
    const hitPlane = raycaster.current.ray.intersectPlane(plane.current, hit.current);
    const aimPoint = hitPlane ?? hit.current.copy(camera.position);

    worldDir.current.copy(aimPoint).sub(camera.position).normalize();
    camQuatInv.current.copy(camera.quaternion).invert();
    localDir.current.copy(worldDir.current).applyQuaternion(camQuatInv.current);

    const yaw = Math.atan2(localDir.current.x, -localDir.current.z);
    const horiz = Math.sqrt(localDir.current.x ** 2 + localDir.current.z ** 2);
    const pitch = Math.atan2(localDir.current.y, horiz);

    const targetYaw = THREE.MathUtils.clamp(yaw, -YAW_LIMIT, YAW_LIMIT);
    const targetPitch = THREE.MathUtils.clamp(pitch, -PITCH_LIMIT, PITCH_LIMIT);

    const t = 1 - Math.exp(-DAMP_SPEED * delta);
    currentYaw.current = THREE.MathUtils.lerp(currentYaw.current, targetYaw, t);
    currentPitch.current = THREE.MathUtils.lerp(currentPitch.current, targetPitch, t);

    rig.current.position.copy(HELD_OFFSET);
    rig.current.rotation.set(currentPitch.current, currentYaw.current, 0, "YXZ");

    if (light.current && target.current) {
      rig.current.getWorldPosition(lensWorldPos.current);
      light.current.position.copy(lensWorldPos.current);
      light.current.target = target.current;
      target.current.position.copy(aimPoint);
    }
  });

  return (
    <group ref={rig}>
      <primitive object={model} />
      {on && (
        <>
          <spotLight
            ref={light}
            angle={0.5}
            penumbra={0.6}
            intensity={55}
            distance={16}
            decay={1.8}
            color="#fff4e0"
            castShadow={false}
          />
          <object3D ref={target} />
          {/* Billboard glow at the real lens position — the emissive glass
              material makes the lens itself read as lit, but with no
              post-processing bloom pipeline in this scene it doesn't
              actually glow/halo on its own; this adds that back. */}
          <sprite position={LENS_LOCAL_POS} scale={[0.22, 0.22, 0.22]}>
            <spriteMaterial map={glowTex} transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} />
          </sprite>
        </>
      )}
    </group>
  );
}
