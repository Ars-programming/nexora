import { describe, expect, it } from "vitest";
import { createSeed } from "@/data/seed";
import { groupByDay } from "./group-by-day";

const [sample] = Object.values(createSeed(new Date()).notifications);
if (!sample) throw new Error("The seed has no notifications");
const at = (day: number, hour: number) => ({
  ...sample,
  createdAt: new Date(2026, 2, day, hour).toISOString(),
});

describe("groupByDay", () => {
  it("goes by the viewer's midnight, and keeps the order", () => {
    const groups = groupByDay([at(18, 23), at(18, 0), at(17, 23)]);
    expect(groups.map(({ day }) => day)).toEqual(["2026-03-18", "2026-03-17"]);
    expect(groups[0]?.notifications).toHaveLength(2);
  });

  it("copes with none", () => {
    expect(groupByDay([])).toEqual([]);
  });
});
