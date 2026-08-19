// Mutable bridge for the mouse-driven torch — deliberately not React state
// since it's read every animation frame and written on every pointermove;
// a re-render per pixel of mouse movement would defeat the point.
export const pointerState = {
  // Normalized device coords, -1..1, y-up (three.js NDC convention). Updated
  // from raw window pointermove so it works whether the cursor is over the
  // WebGL canvas or over a DOM `<Html>` overlay layered on top of it.
  ndcX: 0,
  ndcY: 0,
};
