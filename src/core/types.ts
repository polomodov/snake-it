export type Direction = "up" | "down" | "left" | "right";

export type Position = {
  x: number;
  y: number;
};

export type GameStatus = "running" | "lost";

/** Возвращает число в полуинтервале [0, 1). */
export type Rng = () => number;

export type GameConfig = {
  width: number;
  height: number;
  rng: Rng;
};

export type GameState = {
  width: number;
  height: number;
  snake: Position[];
  direction: Direction;
  queuedDirection: Direction | null;
  food: Position | null;
  score: number;
  status: GameStatus;
  rng: Rng;
};
