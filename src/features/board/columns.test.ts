import { describe, expect, it } from "vitest";
import { taskStatuses, type TaskId } from "@/lib/schemas";
import { findPlace, moveCard, placeAfterKey, toColumns } from "./columns";

const id = (name: string) => name as TaskId;
const columns = toColumns([
  { id: id("a"), status: "todo" },
  { id: id("b"), status: "todo" },
  { id: id("c"), status: "todo" },
  { id: id("d"), status: "done" },
]);

describe("moveCard", () => {
  it.each([
    ["to the top", "c", "todo", 0, ["c", "a", "b"]],
    ["down one", "a", "todo", 1, ["b", "a", "c"]],
    ["to the end", "a", "todo", 99, ["b", "c", "a"]],
    ["nowhere", "b", "todo", 1, ["a", "b", "c"]],
    ["above the top", "c", "todo", -1, ["c", "a", "b"]],
  ] as const)("moves a card %s", (_, card, status, index, expected) => {
    expect(moveCard(columns, id(card), { status, index })[status]).toEqual(expected);
  });

  it("moves a card between columns, so that it is only ever in one", () => {
    const next = moveCard(columns, id("b"), { status: "done", index: 0 });
    expect(next.todo).toEqual(["a", "c"]);
    expect(next.done).toEqual(["b", "d"]);
  });

  it("leaves the original alone", () => {
    moveCard(columns, id("a"), { status: "done", index: 0 });
    expect(columns.todo).toEqual(["a", "b", "c"]);
  });
});

describe("findPlace", () => {
  it("finds a card, or doesn't", () => {
    expect(findPlace(columns, id("c"))).toEqual({ status: "todo", index: 2 });
    expect(findPlace(columns, id("z"))).toBeNull();
  });
});

describe("placeAfterKey", () => {
  const go = (card: string, key: string) => placeAfterKey(columns, id(card), key, taskStatuses);

  it.each([
    ["b", "ArrowUp", { status: "todo", index: 0 }],
    ["b", "ArrowDown", { status: "todo", index: 2 }],
    ["a", "ArrowUp", null],
    ["c", "ArrowDown", null],
    ["c", "ArrowRight", { status: "in-progress", index: 0 }],
    ["c", "ArrowLeft", { status: "backlog", index: 0 }],
    ["d", "ArrowRight", null],
    ["a", "x", null],
  ])("%s, %s", (card, key, expected) => {
    expect(go(card, key)).toEqual(expected);
  });

  it("skips columns that are folded away", () => {
    expect(placeAfterKey(columns, id("a"), "ArrowRight", ["todo", "done"])).toEqual({
      status: "done",
      index: 0,
    });
  });
});
