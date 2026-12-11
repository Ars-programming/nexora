import { describe, expect, it } from "vitest";
import { createSeed } from "@/data/seed";
import { filterProjects, type ProjectFilters } from "./filter-projects";
import { suggestKey } from "./suggest-key";

const projects = Object.values(createSeed(new Date(2026, 2, 18)).projects);
const none: ProjectFilters = {
  search: "",
  status: "",
  health: "",
  lead: "",
  sort: "",
  archived: false,
};
const keys = (filters: Partial<ProjectFilters>, list = projects) =>
  filterProjects(list, { ...none, ...filters }).map(({ key }) => key);

describe("filterProjects", () => {
  it("shows everything, by name, when nothing is set", () => {
    expect(keys({})).toEqual(["ANL", "BIL", "CHK", "WEB", "MOB", "ONB", "SOC", "AST"]);
  });

  it("searches names, keys, and descriptions, whatever the case", () => {
    expect(keys({ search: " CHECKOUT " })).toEqual(["CHK"]);
    expect(keys({ search: "bil" })).toContain("BIL");
    expect(keys({ search: "nothing at all" })).toEqual([]);
  });

  it("combines filters", () => {
    const both = filterProjects(projects, { ...none, status: "active", health: "at-risk" });
    expect(both.length).toBeGreaterThan(0);
    expect(both.every((p) => p.status === "active" && p.health === "at-risk")).toBe(true);
  });

  it("ignores an unknown sort, and sorts by due date", () => {
    expect(keys({ sort: "nonsense" })).toEqual(keys({}));
    const dates = filterProjects(projects, { ...none, sort: "due" }).map(({ dueDate }) => dueDate);
    expect(dates).toEqual([...dates].sort());
  });

  it("keeps archived projects apart", () => {
    const list = projects.map((p) => ({ ...p, archived: p.key === "WEB" }));
    expect(keys({}, list)).not.toContain("WEB");
    expect(keys({ archived: true }, list)).toEqual(["WEB"]);
  });
});

describe("suggestKey", () => {
  it.each([
    ["Design system", [], "DS"],
    ["Mobile", [], "MOB"],
    ["Mobile", ["MOB"], "MOBI"],
    ["Élan vital", [], "EV"],
    ["2026", [], ""],
    ["", [], ""],
    ["X", [], "XA"],
  ])("suggests a key for %j with %j taken", (name, taken, key) => {
    expect(suggestKey(name, taken)).toBe(key);
  });
});
