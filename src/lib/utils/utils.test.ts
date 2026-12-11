import { describe, expect, it } from "vitest";
import { toDateString } from "./dates";
import { createId } from "./id";
import { createRandom } from "./random";

describe("createRandom", () => {
  const take = (seed: number) => Array.from({ length: 50 }, createRandom(seed));

  it("repeats for the same seed and differs for another", () => {
    expect(take(7)).toEqual(take(7));
    expect(take(7)).not.toEqual(take(8));
  });

  it("stays from 0 up to 1", () => {
    expect(take(3).every((n) => n >= 0 && n < 1)).toBe(true);
  });
});

describe("toDateString", () => {
  it("gives the local day", () => {
    expect(toDateString(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});

describe("createId", () => {
  it("never repeats", () => {
    expect(new Set(Array.from({ length: 500 }, () => createId())).size).toBe(500);
  });
});
