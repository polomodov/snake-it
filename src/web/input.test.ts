import { describe, expect, it } from "vitest";
import { directionFromKey, directionFromKeyboard, directionFromSwipe } from "./input";

describe("directionFromKey", () => {
  it("понимает WASD без учёта регистра", () => {
    expect(directionFromKey("w")).toBe("up");
    expect(directionFromKey("A")).toBe("left");
    expect(directionFromKey("s")).toBe("down");
    expect(directionFromKey("D")).toBe("right");
    expect(directionFromKey("ArrowUp")).toBeNull();
  });
});

describe("directionFromKeyboard", () => {
  it("берёт физические клавиши WASD даже на русской раскладке", () => {
    expect(directionFromKeyboard({ key: "ц", code: "KeyW" })).toBe("up");
    expect(directionFromKeyboard({ key: "ф", code: "KeyA" })).toBe("left");
    expect(directionFromKeyboard({ key: "ы", code: "KeyS" })).toBe("down");
    expect(directionFromKeyboard({ key: "в", code: "KeyD" })).toBe("right");
  });
});

describe("directionFromSwipe", () => {
  it("игнорирует короткие жесты", () => {
    expect(directionFromSwipe(10, 10, 24)).toBeNull();
  });

  it("берёт доминирующую ось", () => {
    expect(directionFromSwipe(40, 5, 24)).toBe("right");
    expect(directionFromSwipe(-40, 5, 24)).toBe("left");
    expect(directionFromSwipe(5, 40, 24)).toBe("down");
    expect(directionFromSwipe(5, -40, 24)).toBe("up");
  });
});
