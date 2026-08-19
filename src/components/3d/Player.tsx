"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import { ROOM, BOARD, BOARD_Z, CAMERA_Z, PLAYER_RADIUS, BOARD_STANDOFF, MOVE_SPEED } from "./constants";
import { pointerState } from "./inputState";

const MAX_YAW = 0.18; // radians of look-around from mouse, each side
const MAX_PITCH = 0.12;

// WASD strafes the camera in a straight line (no pointer-lock — the cursor
// stays free for dragging board items and aiming the torch). The camera's
// base heading always faces the board (-Z); mouse position adds a small
// look-around offset on top, same input the torch already reads. Rotation
// is set directly rather than via a per-frame lookAt-at-fixed-point, which
// used to make the DOM board panel skew as you strafed.
export default function Player() {
  const { camera } = useThree();
  const [, getKeys] = useKeyboardControls();
  const initialized = useRef(false);

  useFrame((_, delta) => {
    if (!initialized.current) {
      camera.position.set(0, BOARD.centerY, CAMERA_Z);
      initialized.current = true;
    }

    const { forward, backward, left, right } = getKeys();
    const moveZ = (forward ? 1 : 0) - (backward ? 1 : 0);
    const moveX = (right ? 1 : 0) - (left ? 1 : 0);

    if (moveX !== 0 || moveZ !== 0) {
      const len = Math.hypot(moveX, moveZ) || 1;
      const dx = (moveX / len) * MOVE_SPEED * delta;
      const dz = (-moveZ / len) * MOVE_SPEED * delta;

      const halfW = ROOM.width / 2 - PLAYER_RADIUS;
      const minZ = BOARD_Z + BOARD_STANDOFF;
      const maxZ = ROOM.depth / 2 - PLAYER_RADIUS;

      camera.position.x = Math.max(-halfW, Math.min(halfW, camera.position.x + dx));
      camera.position.z = Math.max(minZ, Math.min(maxZ, camera.position.z + dz));
    }

    camera.rotation.order = "YXZ";
    camera.rotation.set(pointerState.ndcY * MAX_PITCH, -pointerState.ndcX * MAX_YAW, 0);
  });

  return null;
}
