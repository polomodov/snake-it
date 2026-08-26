import type { Direction, GameConfig, GameState, Position, Rng } from "./types";

export const DEFAULT_WIDTH = 20;
export const DEFAULT_HEIGHT = 20;
export const INITIAL_LENGTH = 3;

const OPPOSITE: Record<Direction, Direction> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

const DELTA: Record<Direction, Position> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

function cellKey(position: Position): string {
  return `${position.x},${position.y}`;
}

function positionsEqual(a: Position, b: Position): boolean {
  return a.x === b.x && a.y === b.y;
}

function occupiedSet(snake: readonly Position[]): Set<string> {
  return new Set(snake.map(cellKey));
}

export function spawnFood(
  width: number,
  height: number,
  snake: readonly Position[],
  rng: Rng,
): Position | null {
  const occupied = occupiedSet(snake);
  const free: Position[] = [];

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!occupied.has(cellKey({ x, y }))) {
        free.push({ x, y });
      }
    }
  }

  if (free.length === 0) {
    return null;
  }

  const index = Math.min(free.length - 1, Math.floor(rng() * free.length));
  return free[index] ?? null;
}

function initialSnake(width: number, height: number): Position[] {
  const headX = Math.floor(width / 2);
  const headY = Math.floor(height / 2);
  const snake: Position[] = [];

  for (let i = 0; i < INITIAL_LENGTH; i += 1) {
    snake.push({ x: headX - i, y: headY });
  }

  return snake;
}

export function createGame(config: GameConfig): GameState {
  const snake = initialSnake(config.width, config.height);

  return {
    width: config.width,
    height: config.height,
    snake,
    direction: "right",
    queuedDirection: null,
    food: spawnFood(config.width, config.height, snake, config.rng),
    score: 0,
    status: "running",
    rng: config.rng,
  };
}

export function enqueueDirection(state: GameState, direction: Direction): GameState {
  if (state.status !== "running") {
    return state;
  }

  if (direction === OPPOSITE[state.direction]) {
    return state;
  }

  if (state.queuedDirection === direction) {
    return state;
  }

  return { ...state, queuedDirection: direction };
}

function stepHead(head: Position, direction: Direction): Position {
  const delta = DELTA[direction];
  return { x: head.x + delta.x, y: head.y + delta.y };
}

function hitsWall(position: Position, width: number, height: number): boolean {
  return position.x < 0 || position.y < 0 || position.x >= width || position.y >= height;
}

function hitsSnake(position: Position, body: readonly Position[]): boolean {
  return body.some((segment) => positionsEqual(segment, position));
}

export function tick(state: GameState): GameState {
  if (state.status !== "running") {
    return state;
  }

  const direction = state.queuedDirection ?? state.direction;
  const head = state.snake[0];

  if (head === undefined) {
    return { ...state, status: "lost", queuedDirection: null };
  }

  const nextHead = stepHead(head, direction);
  const eating = state.food !== null && positionsEqual(nextHead, state.food);
  const bodyToCheck = eating ? state.snake : state.snake.slice(0, -1);

  if (hitsWall(nextHead, state.width, state.height) || hitsSnake(nextHead, bodyToCheck)) {
    return { ...state, direction, queuedDirection: null, status: "lost" };
  }

  const snake = eating ? [nextHead, ...state.snake] : [nextHead, ...state.snake.slice(0, -1)];
  const score = eating ? state.score + 1 : state.score;
  const food = eating ? spawnFood(state.width, state.height, snake, state.rng) : state.food;

  return {
    ...state,
    snake,
    direction,
    queuedDirection: null,
    food,
    score,
  };
}

export function restart(state: GameState): GameState {
  return createGame({
    width: state.width,
    height: state.height,
    rng: state.rng,
  });
}

export function createDefaultGame(rng: Rng = Math.random): GameState {
  return createGame({
    width: DEFAULT_WIDTH,
    height: DEFAULT_HEIGHT,
    rng,
  });
}
