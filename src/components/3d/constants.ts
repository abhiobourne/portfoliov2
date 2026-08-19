// Proportions follow a real wall-mounted corkboard reference: board occupies
// ~56% of wall width and ~53% of wall height, centered with generous dark
// margin around it (not edge-to-edge) so it still reads as a board on a wall
// in a dark room, not as the room itself.
export const ROOM = {
  width: 15,
  height: 10,
  depth: 14,
};

export const BOARD = {
  width: ROOM.width * 0.56,
  height: ROOM.height * 0.53,
  centerY: ROOM.height * 0.46,
};

// Mitered wood frame around the cork, in world units.
export const FRAME_WIDTH = 0.32;
export const FRAME_DEPTH = 0.14;

export const BOARD_Z = -ROOM.depth / 2 + 0.05;
// Camera spawn distance from the board — close enough that it dominates the
// frame, far enough to leave the dark wall margin visible around it. WASD
// pans the camera from here; it isn't a hard fixed shot.
export const CAMERA_Z = BOARD_Z + 8.5;

export const PLAYER_RADIUS = 0.4;
export const BOARD_STANDOFF = 1.4;
export const MOVE_SPEED = 4.5;
