import type { Direction } from "../core";

const KEY_TO_DIRECTION: Record<string, Direction> = {
  w: "up",
  a: "left",
  s: "down",
  d: "right",
};

const CODE_TO_DIRECTION: Record<string, Direction> = {
  KeyW: "up",
  KeyA: "left",
  KeyS: "down",
  KeyD: "right",
};

export function directionFromKey(key: string): Direction | null {
  return KEY_TO_DIRECTION[key.toLowerCase()] ?? null;
}

export function directionFromKeyboard(event: {
  key: string;
  code: string;
}): Direction | null {
  return CODE_TO_DIRECTION[event.code] ?? directionFromKey(event.key);
}

export function directionFromSwipe(
  dx: number,
  dy: number,
  threshold: number,
): Direction | null {
  if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) {
    return null;
  }

  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx > 0 ? "right" : "left";
  }

  return dy > 0 ? "down" : "up";
}
