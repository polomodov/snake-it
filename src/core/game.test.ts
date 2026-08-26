import { describe, expect, it } from "vitest";
import {
  createGame,
  enqueueDirection,
  restart,
  spawnFood,
  tick,
  type GameState,
  type Position,
} from "./index";

function cellKey(position: Position): string {
  return `${position.x},${position.y}`;
}

function occupies(snake: readonly Position[], position: Position): boolean {
  return snake.some((segment) => segment.x === position.x && segment.y === position.y);
}

function constantRng(value: number) {
  return () => value;
}

function placeFood(state: GameState, food: Position | null): GameState {
  return { ...state, food };
}

describe("createGame", () => {
  it("ставит змейку длины 3 в центре и направляет вправо", () => {
    const state = createGame({ width: 8, height: 8, rng: constantRng(0) });

    expect(state.snake).toEqual([
      { x: 4, y: 4 },
      { x: 3, y: 4 },
      { x: 2, y: 4 },
    ]);
    expect(state.direction).toBe("right");
    expect(state.queuedDirection).toBeNull();
    expect(state.score).toBe(0);
    expect(state.status).toBe("running");
  });

  it("спавнит еду только на свободной клетке", () => {
    const state = createGame({ width: 5, height: 5, rng: constantRng(0) });
    const occupied = new Set(state.snake.map(cellKey));

    expect(state.food).not.toBeNull();
    expect(occupied.has(cellKey(state.food!))).toBe(false);
  });
});

describe("tick", () => {
  it("сдвигает голову по текущему направлению и убирает хвост", () => {
    let state = createGame({ width: 8, height: 8, rng: constantRng(0) });
    const food = { x: 0, y: 0 };
    state = placeFood(state, food);

    state = tick(state);

    expect(state.snake).toEqual([
      { x: 5, y: 4 },
      { x: 4, y: 4 },
      { x: 3, y: 4 },
    ]);
    expect(state.score).toBe(0);
    expect(state.food).toEqual(food);
  });

  it("растёт и увеличивает счёт при поедании", () => {
    let state = createGame({ width: 8, height: 8, rng: constantRng(0) });
    const head = state.snake[0]!;
    state = placeFood(state, { x: head.x + 1, y: head.y });

    state = tick(state);

    expect(state.snake).toHaveLength(4);
    expect(state.snake[0]).toEqual({ x: 5, y: 4 });
    expect(state.score).toBe(1);
    expect(state.food).not.toBeNull();
    expect(occupies(state.snake, state.food!)).toBe(false);
  });

  it("проигрывает при столкновении со стеной", () => {
    let state = createGame({ width: 5, height: 5, rng: constantRng(0) });
    state = placeFood(state, { x: 0, y: 0 });

    state = tick(tick(tick(state)));

    expect(state.status).toBe("lost");
    expect(state.snake[0]).toEqual({ x: 4, y: 2 });
  });

  it("проигрывает при столкновении с собой", () => {
    let state = createGame({ width: 8, height: 8, rng: constantRng(0) });
    state = {
      ...state,
      snake: [
        { x: 3, y: 3 },
        { x: 3, y: 4 },
        { x: 2, y: 4 },
        { x: 2, y: 3 },
        { x: 2, y: 2 },
      ],
      direction: "left",
      queuedDirection: null,
      food: { x: 7, y: 7 },
    };

    state = tick(state);

    expect(state.status).toBe("lost");
  });

  it("не считает столкновением клетку, которую покидает хвост", () => {
    let state = createGame({ width: 8, height: 8, rng: constantRng(0) });
    state = {
      ...state,
      snake: [
        { x: 2, y: 1 },
        { x: 2, y: 2 },
        { x: 1, y: 2 },
        { x: 1, y: 1 },
      ],
      direction: "left",
      queuedDirection: null,
      food: { x: 7, y: 7 },
    };

    state = tick(state);

    expect(state.status).toBe("running");
    expect(state.snake[0]).toEqual({ x: 1, y: 1 });
  });

  it("не двигает уже проигравшую партию", () => {
    let state = createGame({ width: 5, height: 5, rng: constantRng(0) });
    state = placeFood(state, { x: 0, y: 0 });
    state = tick(tick(tick(state)));
    const lost = state;

    expect(tick(lost)).toBe(lost);
  });
});

describe("enqueueDirection", () => {
  it("игнорирует разворот на 180°, который врезал бы в шею", () => {
    let state = createGame({ width: 8, height: 8, rng: constantRng(0) });
    state = placeFood(state, { x: 0, y: 0 });
    const head = state.snake[0]!;

    state = enqueueDirection(state, "left");
    expect(state.queuedDirection).toBeNull();

    state = tick(state);
    expect(state.direction).toBe("right");
    expect(state.snake[0]).toEqual({ x: head.x + 1, y: head.y });
  });

  it("кладёт один поворот в очередь и применяет его на следующем тике", () => {
    let state = createGame({ width: 8, height: 8, rng: constantRng(0) });
    state = placeFood(state, { x: 0, y: 0 });
    const head = state.snake[0]!;

    state = enqueueDirection(state, "up");
    expect(state.queuedDirection).toBe("up");

    state = enqueueDirection(state, "down");
    expect(state.queuedDirection).toBe("down");

    state = tick(state);
    expect(state.direction).toBe("down");
    expect(state.queuedDirection).toBeNull();
    expect(state.snake[0]).toEqual({ x: head.x, y: head.y + 1 });
  });
});

describe("spawnFood", () => {
  it("выбирает клетку из свободных по значению rng", () => {
    const snake: Position[] = [
      { x: 1, y: 0 },
      { x: 0, y: 0 },
    ];
    const first = spawnFood(2, 2, snake, constantRng(0));
    const last = spawnFood(2, 2, snake, constantRng(0.999));

    expect(first).toEqual({ x: 0, y: 1 });
    expect(last).toEqual({ x: 1, y: 1 });
    expect(occupies(snake, first!)).toBe(false);
    expect(occupies(snake, last!)).toBe(false);
  });

  it("возвращает null, если свободных клеток нет", () => {
    const snake: Position[] = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
    ];

    expect(spawnFood(2, 2, snake, constantRng(0))).toBeNull();
  });
});

describe("restart", () => {
  it("начинает новую партию с тем же полем", () => {
    let state = createGame({ width: 5, height: 5, rng: constantRng(0) });
    state = placeFood(state, { x: 0, y: 0 });
    state = tick(tick(tick(state)));
    expect(state.status).toBe("lost");

    state = restart(state);

    expect(state.status).toBe("running");
    expect(state.score).toBe(0);
    expect(state.snake).toHaveLength(3);
    expect(state.width).toBe(5);
    expect(state.height).toBe(5);
    expect(state.direction).toBe("right");
  });
});
