import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import HomePage from "./page";
import { Providers } from "./providers";

function renderPage() {
  return render(
    <Providers>
      <HomePage />
    </Providers>,
  );
}

describe("HomePage", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = "";
  });

  it("renders the headline", () => {
    renderPage();
    expect(
      screen.getByRole("heading", { level: 1, name: /project management, refined/i }),
    ).toBeInTheDocument();
  });

  it("gives the theme toggle an accessible name and switches the theme", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole("button", { name: "Switch to dark theme" }));

    expect(document.documentElement).toHaveClass("dark");
    expect(screen.getByRole("button", { name: "Switch to light theme" })).toBeInTheDocument();
  });
});
