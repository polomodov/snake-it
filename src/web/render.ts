import type { GameState } from "../core";

const FIELD = "#1b2118";
const GRID = "#262e21";
const SNAKE = "#8fbf5a";
const HEAD = "#c6e38a";
const FOOD = "#e06c5a";
const OVERLAY = "rgba(12, 14, 10, 0.72)";
const TEXT = "#e8eedc";

export function sizeCanvas(canvas: HTMLCanvasElement, grid: number): number {
  const hintSpace = 120;
  const maxCss = Math.min(window.innerWidth - 32, window.innerHeight - hintSpace);
  const cellCss = Math.max(12, Math.floor(maxCss / grid));
  const cssSize = cellCss * grid;
  const dpr = window.devicePixelRatio || 1;

  canvas.width = Math.floor(cssSize * dpr);
  canvas.height = Math.floor(cssSize * dpr);
  canvas.style.width = `${cssSize}px`;
  canvas.style.height = `${cssSize}px`;

  return canvas.width / grid;
}

export function renderGame(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  cellSize: number,
): void {
  const width = state.width * cellSize;
  const height = state.height * cellSize;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = FIELD;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = GRID;
  ctx.lineWidth = Math.max(1, cellSize * 0.03);

  for (let x = 0; x <= state.width; x += 1) {
    ctx.beginPath();
    ctx.moveTo(x * cellSize, 0);
    ctx.lineTo(x * cellSize, height);
    ctx.stroke();
  }

  for (let y = 0; y <= state.height; y += 1) {
    ctx.beginPath();
    ctx.moveTo(0, y * cellSize);
    ctx.lineTo(width, y * cellSize);
    ctx.stroke();
  }

  if (state.food) {
    drawCell(ctx, state.food.x, state.food.y, cellSize, FOOD, 0.18);
  }

  for (let i = state.snake.length - 1; i >= 0; i -= 1) {
    const segment = state.snake[i];
    if (!segment) {
      continue;
    }
    drawCell(ctx, segment.x, segment.y, cellSize, i === 0 ? HEAD : SNAKE, 0.12);
  }

  if (state.status === "lost") {
    ctx.fillStyle = OVERLAY;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = TEXT;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `600 ${Math.floor(cellSize * 1.1)}px system-ui, sans-serif`;
    ctx.fillText("Игра окончена", width / 2, height / 2 - cellSize * 0.6);
    ctx.font = `400 ${Math.floor(cellSize * 0.55)}px system-ui, sans-serif`;
    ctx.fillText("WASD, пробел или тап — заново", width / 2, height / 2 + cellSize * 0.5);
  }
}

function drawCell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cellSize: number,
  color: string,
  insetRatio: number,
): void {
  const inset = cellSize * insetRatio;
  ctx.fillStyle = color;
  ctx.fillRect(
    x * cellSize + inset,
    y * cellSize + inset,
    cellSize - inset * 2,
    cellSize - inset * 2,
  );
}