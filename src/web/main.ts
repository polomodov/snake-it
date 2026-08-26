import {
  createDefaultGame,
  enqueueDirection,
  restart,
  tick,
  type Direction,
  type GameState,
} from "../core";
import { directionFromKeyboard, directionFromSwipe } from "./input";
import { renderGame, sizeCanvas } from "./render";

const TICK_MS = 150;
const SWIPE_THRESHOLD_PX = 24;

function requireGameUi(): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  scoreEl: HTMLElement;
} {
  const canvasEl = document.querySelector("#game");
  const scoreNode = document.querySelector("#score");

  if (!(canvasEl instanceof HTMLCanvasElement) || !(scoreNode instanceof HTMLElement)) {
    throw new Error("Не найдены элементы игры");
  }

  const context = canvasEl.getContext("2d");
  if (!context) {
    throw new Error("Canvas 2D недоступен");
  }

  return { canvas: canvasEl, ctx: context, scoreEl: scoreNode };
}

const { canvas, ctx, scoreEl } = requireGameUi();

canvas.tabIndex = 0;
canvas.setAttribute("aria-label", "Поле Змейки");

let state: GameState = createDefaultGame();
let cellSize = sizeCanvas(canvas, state.width);
let accumulator = 0;
let lastTime = performance.now();
let started = false;
let touchStart: { x: number; y: number } | null = null;

function syncScore(): void {
  scoreEl.textContent = `Счёт: ${state.score}`;
}

function resize(): void {
  cellSize = sizeCanvas(canvas, state.width);
}

function tryRestart(): void {
  if (state.status !== "lost") {
    return;
  }

  state = restart(state);
  accumulator = 0;
  started = false;
  syncScore();
}

function applyDirection(direction: Direction): void {
  if (state.status === "lost") {
    state = restart(state);
    accumulator = 0;
    syncScore();
  }

  started = true;
  state = enqueueDirection(state, direction);
}

window.addEventListener("resize", resize);

window.addEventListener(
  "keydown",
  (event) => {
    if (event.code === "Space" || event.key === " ") {
      event.preventDefault();
      tryRestart();
      return;
    }

    const direction = directionFromKeyboard(event);
    if (!direction) {
      return;
    }

    event.preventDefault();
    applyDirection(direction);
  },
  true,
);

canvas.addEventListener("pointerdown", () => {
  canvas.focus();
});

canvas.addEventListener(
  "touchstart",
  (event) => {
    const touch = event.changedTouches[0];
    if (!touch) {
      return;
    }
    event.preventDefault();
    touchStart = { x: touch.clientX, y: touch.clientY };
  },
  { passive: false },
);

canvas.addEventListener("click", () => {
  tryRestart();
});

canvas.addEventListener(
  "touchend",
  (event) => {
    const touch = event.changedTouches[0];
    if (!touch || !touchStart) {
      return;
    }
    event.preventDefault();

    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;
    touchStart = null;

    const direction = directionFromSwipe(dx, dy, SWIPE_THRESHOLD_PX);
    if (direction) {
      applyDirection(direction);
      return;
    }

    tryRestart();
  },
  { passive: false },
);

function frame(now: number): void {
  const delta = now - lastTime;
  lastTime = now;

  if (started && state.status === "running") {
    accumulator += delta;
    while (accumulator >= TICK_MS) {
      state = tick(state);
      accumulator -= TICK_MS;
    }
    syncScore();
  } else {
    accumulator = 0;
  }

  renderGame(ctx, state, cellSize);
  requestAnimationFrame(frame);
}

syncScore();
canvas.focus();
requestAnimationFrame(frame);
