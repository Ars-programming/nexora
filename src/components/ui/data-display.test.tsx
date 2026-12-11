import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TaskTable } from "@/features/dev-gallery/task-table";
import {
  Avatar,
  AvatarGroup,
  EmptyState,
  ErrorState,
  Progress,
  SkeletonCard,
  SkeletonRegion,
  StatusBadge,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  getAvatarHue,
  getInitials,
} from ".";

describe("Tabs", () => {
  it("switches with the arrow keys", async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="board">
        <TabsList aria-label="Views">
          <TabsTrigger value="board">Board</TabsTrigger>
          <TabsTrigger value="list">List</TabsTrigger>
        </TabsList>
        <TabsContent value="board">Board view</TabsContent>
        <TabsContent value="list">List view</TabsContent>
      </Tabs>,
    );
    await user.tab();
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("tab", { name: "List" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Board" })).toHaveAttribute("aria-selected", "false");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("List view");
  });
});

describe("Avatar", () => {
  it.each([
    ["Maya Lindqvist", "ML"],
    ["Ana de la Cruz", "AC"],
    ["Élodie", "É"],
    ["  ", ""],
  ])("turns %j into %j", (name, initials) => {
    expect(getInitials(name)).toBe(initials);
  });

  it("falls back to initials and is named after the person", () => {
    render(<Avatar name="Maya Lindqvist" />);
    expect(screen.getByRole("img", { name: "Maya Lindqvist" })).toHaveTextContent("ML");
  });

  it("gives the same name the same hue", () => {
    expect(getAvatarHue("Priya Raman")).toBe(getAvatarHue("Priya Raman"));
  });

  it("collapses a long group and names the people it hides", () => {
    render(
      <AvatarGroup
        label="Members"
        max={1}
        people={[{ name: "Maya Lindqvist" }, { name: "Jonas Weber" }, { name: "Aiko Tanaka" }]}
      />,
    );
    expect(screen.getByRole("img", { name: "2 more: Jonas Weber, Aiko Tanaka" })).toHaveTextContent(
      "+2",
    );
  });
});

describe("Table", () => {
  it("sorts and reports the direction", async () => {
    const user = userEvent.setup();
    render(<TaskTable />);
    const firstTask = () => screen.getAllByRole("row")[1];
    const header = screen.getByRole("columnheader", { name: "Priority" });
    const button = screen.getByRole("button", { name: "Priority" });

    expect(screen.getByRole("columnheader", { name: "Due" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    expect(header).toHaveAttribute("aria-sort", "none");

    await user.click(button);
    expect(header).toHaveAttribute("aria-sort", "ascending");
    expect(firstTask()).toHaveTextContent("Urgent");

    await user.click(button);
    expect(header).toHaveAttribute("aria-sort", "descending");
    expect(firstTask()).toHaveTextContent("Low");
  });

  it("scrolls inside a named, focusable region", () => {
    render(<TaskTable />);
    expect(screen.getByRole("region", { name: "Sample tasks" })).toHaveAttribute("tabindex", "0");
  });
});

describe("feedback", () => {
  it("clamps progress to 100", () => {
    render(<Progress value={140} aria-label="Sprint" />);
    expect(screen.getByRole("progressbar", { name: "Sprint" })).toHaveAttribute(
      "aria-valuenow",
      "100",
    );
  });

  it("announces loading once", () => {
    render(
      <SkeletonRegion label="Loading tasks">
        <SkeletonCard />
      </SkeletonRegion>,
    );
    expect(screen.getByRole("status")).toHaveTextContent(/^Loading tasks$/);
  });

  it("writes the status out in words", () => {
    render(<StatusBadge status="in-review" />);
    expect(screen.getByText("In review")).toBeInTheDocument();
  });

  it("shows an empty state with its action", () => {
    render(<EmptyState icon={null} title="No tasks yet" action={<button>New task</button>} />);
    expect(screen.getByText("No tasks yet")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New task" })).toBeInTheDocument();
  });

  it("announces an error and retries", async () => {
    const onRetry = vi.fn();
    render(<ErrorState title="Couldn’t load tasks" onRetry={onRetry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn’t load tasks");
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
