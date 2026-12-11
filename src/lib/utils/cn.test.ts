import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("joins class names", () => {
    expect(cn("flex", "gap-2")).toBe("flex gap-2");
  });

  it("drops falsy values and supports conditional objects", () => {
    expect(cn("flex", false, null, undefined, { hidden: false, "gap-2": true })).toBe("flex gap-2");
  });

  it("lets later Tailwind utilities win over conflicting earlier ones", () => {
    expect(cn("px-2 text-sm", "px-4")).toBe("text-sm px-4");
  });

  it("keeps a custom text size next to a text color", () => {
    expect(cn("text-meta", "text-fg-subtle")).toBe("text-meta text-fg-subtle");
  });
});
