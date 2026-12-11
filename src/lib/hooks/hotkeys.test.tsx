import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useHotkeys } from "./use-hotkeys";

const keys = { "mod+k": vi.fn(), "?": vi.fn(), "g d": vi.fn() };

function Page({ dialog = false }) {
  useHotkeys(keys);
  return (
    <>
      <input aria-label="Name" />
      {dialog ? <div role="dialog" /> : null}
    </>
  );
}

const press = (key: string, init = {}, target: Element = document.body) =>
  fireEvent.keyDown(target, { key, ...init });

describe("useHotkeys", () => {
  it("runs keys, combinations, and sequences", () => {
    render(<Page />);
    press("?");
    press("k", { ctrlKey: true });
    press("k", { metaKey: true });
    press("g");
    press("d");
    expect(keys["?"]).toHaveBeenCalledTimes(1);
    expect(keys["mod+k"]).toHaveBeenCalledTimes(2);
    expect(keys["g d"]).toHaveBeenCalledTimes(1);
  });

  it("ignores plain keys while typing or in a dialog, but not combinations", () => {
    vi.clearAllMocks();
    const { rerender } = render(<Page />);
    const input = screen.getByLabelText("Name");
    press("?", {}, input);
    press("k", { ctrlKey: true }, input);
    rerender(<Page dialog />);
    press("?");
    expect(keys["?"]).not.toHaveBeenCalled();
    expect(keys["mod+k"]).toHaveBeenCalledTimes(1);
  });
});
