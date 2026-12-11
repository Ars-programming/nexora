import type { FormEvent } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Button,
  Checkbox,
  Field,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  Switch,
} from ".";

describe("Button", () => {
  it.each(["primary", "secondary", "outline", "ghost", "danger", "link"] as const)(
    "renders the %s variant as a non-submitting button",
    (variant) => {
      render(<Button variant={variant}>Save</Button>);
      expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("type", "button");
    },
  );

  it("does not respond when disabled", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );
    await userEvent.click(screen.getByRole("button"), { pointerEventsCheck: 0 });
    expect(onClick).not.toHaveBeenCalled();
  });

  it("is busy, keeps its name, and blocks clicks and submits while loading", async () => {
    const onClick = vi.fn();
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit" loading onClick={onClick}>
          Save
        </Button>
      </form>,
    );
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("can render as a link", () => {
    render(
      <Button asChild>
        <a href="#top">Top</a>
      </Button>,
    );
    expect(screen.getByRole("link", { name: "Top" })).toHaveAttribute("data-slot", "button");
  });
});

describe("Field", () => {
  it("names and describes its control", () => {
    render(
      <Field label="Project name" description="Visible to everyone.">
        <Input />
      </Field>,
    );
    const input = screen.getByLabelText("Project name");
    expect(input).toHaveAccessibleDescription("Visible to everyone.");
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("marks its control invalid and includes the error in the description", () => {
    render(
      <Field label="Email" description="Work address." error="Enter an email.">
        <Input />
      </Field>,
    );
    const input = screen.getByLabelText("Email");
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription("Work address. Enter an email.");
  });

  it("toggles a checkbox and a switch from their labels", async () => {
    render(
      <>
        <Field layout="inline" label="Add to calendar">
          <Checkbox />
        </Field>
        <Field layout="inline" label="Daily digest">
          <Switch />
        </Field>
      </>,
    );
    await userEvent.click(screen.getByText("Add to calendar"));
    await userEvent.click(screen.getByText("Daily digest"));
    expect(screen.getByRole("checkbox", { name: "Add to calendar" })).toBeChecked();
    expect(screen.getByRole("switch", { name: "Daily digest" })).toBeChecked();
  });
});

describe("Select", () => {
  it("picks an option with the keyboard", async () => {
    const onValueChange = vi.fn();
    render(
      <Field label="Priority">
        <Select onValueChange={onValueChange}>
          <SelectTrigger placeholder="Choose" />
          <SelectContent>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </Field>,
    );
    screen.getByRole("combobox", { name: "Priority" }).focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("option", { name: "High" });
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("low");
  });
});
