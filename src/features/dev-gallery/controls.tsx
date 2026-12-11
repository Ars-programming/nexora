"use client";

import { ArrowRight, Bell, Ellipsis, Plus, Search } from "lucide-react";
import { useState } from "react";
import {
  Button,
  Checkbox,
  Field,
  IconButton,
  Input,
  Kbd,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  Separator,
  Switch,
  Textarea,
} from "@/components/ui";
import { Example, Row, Section } from "./section";

const variants = [
  ["primary", "Create task"],
  ["secondary", "Invite people"],
  ["outline", "Export"],
  ["ghost", "Cancel"],
  ["danger", "Delete project"],
  ["link", "View activity"],
] as const;

function LoadingDemo() {
  const [loading, setLoading] = useState(false);
  return (
    <Button
      loading={loading}
      onClick={() => {
        setLoading(true);
        setTimeout(() => setLoading(false), 1600);
      }}
    >
      Save and wait
    </Button>
  );
}

export function ControlsSections() {
  return (
    <>
      <Section
        id="buttons"
        description="One primary action per view. Everything else steps back. Hover, press, and tab through them."
      >
        <Example title="Variants">
          <Row>
            {variants.map(([variant, label]) => (
              <Button key={variant} variant={variant}>
                {label}
              </Button>
            ))}
          </Row>
        </Example>
        <Example title="Sizes">
          <Row>
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </Row>
        </Example>
        <Example title="With icons">
          <Row>
            <Button>
              <Plus aria-hidden="true" />
              New project
            </Button>
            <Button variant="secondary">
              Continue
              <ArrowRight aria-hidden="true" />
            </Button>
            <IconButton aria-label="Search">
              <Search />
            </IconButton>
            <IconButton aria-label="Notifications" variant="secondary">
              <Bell />
            </IconButton>
            <IconButton aria-label="More options" variant="outline" size="icon-sm">
              <Ellipsis />
            </IconButton>
          </Row>
        </Example>
        <Example title="Disabled">
          <Row>
            {variants.map(([variant, label]) => (
              <Button key={variant} variant={variant} disabled>
                {label}
              </Button>
            ))}
          </Row>
        </Example>
        <Example title="Loading">
          <Row>
            <LoadingDemo />
            <Button loading>Saving</Button>
            <Button loading variant="secondary">
              Uploading
            </Button>
          </Row>
        </Example>
        <Example title="Link and keyboard hint">
          <Row>
            <Button asChild variant="outline">
              <a href="#forms">Jump to forms</a>
            </Button>
            <Separator orientation="vertical" className="h-5 self-center!" />
            <span className="inline-flex items-center gap-1.5 text-sm text-fg-muted">
              Search <Kbd>Ctrl</Kbd>
              <Kbd>K</Kbd>
            </span>
          </Row>
        </Example>
      </Section>

      <Section
        id="forms"
        description="Labels, hints, and errors are wired to their control, so screen readers hear what everyone else sees."
      >
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Project name" description="Visible to everyone in the workspace.">
            <Input placeholder="Mobile checkout redesign" />
          </Field>
          <Field label="Work email" error="Enter an address like maya@northwind.example.">
            <Input type="email" defaultValue="maya@northwind" />
          </Field>
          <Field label="Priority">
            <Select>
              <SelectTrigger placeholder="Choose a priority" />
              <SelectContent>
                <SelectItem value="urgent">Urgent</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Project ID" description="Set when the project is created.">
            <Input disabled defaultValue="NEX-128" />
          </Field>
          <Field label="Brief" description="What does done look like?" className="sm:col-span-2">
            <Textarea placeholder="Customers can pay in two taps from any product page." />
          </Field>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field layout="inline" label="Add to the team calendar">
            <Checkbox defaultChecked />
          </Field>
          <Field layout="inline" label="Daily digest" description="Sent at 9:00 on weekdays.">
            <Switch defaultChecked />
          </Field>
          <Field layout="inline" label="Select all tasks">
            <Checkbox defaultChecked="indeterminate" />
          </Field>
          <Field layout="inline" label="Mentions only">
            <Switch />
          </Field>
          <Field layout="inline" label="Accept the brand guidelines" error="Required to publish.">
            <Checkbox />
          </Field>
          <Field layout="inline" label="Weekend reminders">
            <Switch disabled />
          </Field>
        </div>
      </Section>
    </>
  );
}
