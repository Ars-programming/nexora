import { describe, expect, it } from "vitest";
import { createSeed } from "@/data/seed";
import { searchWorkspace, splitMatches } from "./search";

const seed = createSeed(new Date(2026, 2, 18, 12));
const search = (query: string) =>
  searchWorkspace(query, {
    projects: Object.values(seed.projects),
    tasks: Object.values(seed.tasks),
    people: Object.values(seed.members),
    comments: Object.values(seed.comments),
    projectRecords: seed.projects,
  });

describe("searchWorkspace", () => {
  it("finds nothing for an empty search", () => {
    expect(search("").total).toBe(0);
    expect(search("   ").total).toBe(0);
  });

  it("finds a task by its key", () => {
    expect(search("chk-14").tasks[0]?.id).toBe("task-chk-14");
  });

  it("finds people by name or job, and projects by name", () => {
    expect(search("raman").people.map(({ name }) => name)).toEqual(["Priya Raman"]);
    expect(search("design lead").people.map(({ name }) => name)).toContain("Elena Petrova");
    expect(search("CHECKOUT").projects[0]?.key).toBe("CHK");
  });

  it("needs every word, in any order", () => {
    expect(search("webhooks billing").tasks.map(({ title }) => title)).toContain(
      "Migrate billing webhooks",
    );
    expect(search("billing zebra").total).toBe(0);
  });

  it("puts matches in the name first", () => {
    const { tasks } = search("checkout");
    expect(tasks[0]?.title.toLowerCase()).toContain("checkout");
  });

  it("isn't upset by symbols", () => {
    expect(() => search("( [ * \\ ?")).not.toThrow();
  });
});

describe("splitMatches", () => {
  const marked = (text: string, query: string) =>
    splitMatches(text, query)
      .map((part) => (part.isMatch ? `[${part.text}]` : part.text))
      .join("");

  it.each([
    ["Design the cart", "the", "Design [the] cart"],
    ["Design the cart", "CART design", "[Design] the [cart]"],
    ["checkout", "check checkout", "[checkout]"],
    ["a (b) c", "(b)", "a [(b)] c"],
    ["plain", "", "plain"],
    ["plain", "x", "plain"],
  ])("%j, %j", (text, query, expected) => {
    expect(marked(text, query)).toBe(expected);
  });

  it("never loses any of the text", () => {
    const text = "One two, ONE two";
    expect(
      splitMatches(text, "one o")
        .map((part) => part.text)
        .join(""),
    ).toBe(text);
  });
});
