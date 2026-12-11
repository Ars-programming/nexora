"use client";

import {
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardLink,
  CardTitle,
  PriorityBadge,
  Progress,
  StatusBadge,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  taskPriorities,
  taskStatuses,
  toast,
} from "@/components/ui";
import { Example, Row, Section } from "./section";
import { TaskTable } from "./task-table";

const tones = ["neutral", "accent", "success", "warning", "danger", "info"] as const;

const people = [
  "Maya Lindqvist",
  "Tomás Herrera",
  "Priya Raman",
  "Jonas Weber",
  "Aiko Tanaka",
  "Samuel Okafor",
].map((name) => ({ name }));

const tabs = ["Overview", "Board", "List", "Files", "Activity", "Settings"];

export function DataSections() {
  return (
    <>
      <Section
        id="badges"
        description="Status is an iris that closes as work moves forward. Priority is a rising diagonal. Both read without color."
      >
        <Example title="Task status">
          <Row>
            {taskStatuses.map((status) => (
              <StatusBadge key={status} status={status} />
            ))}
          </Row>
        </Example>
        <Example title="Priority">
          <div className="flex flex-wrap gap-5">
            {taskPriorities.map((priority) => (
              <PriorityBadge key={priority} priority={priority} />
            ))}
          </div>
        </Example>
        <Example title="Tones">
          <Row>
            {tones.map((tone) => (
              <Badge key={tone} tone={tone} dot className="capitalize">
                {tone}
              </Badge>
            ))}
          </Row>
        </Example>
      </Section>

      <Section
        id="avatars"
        description="Initials get a color from the person’s name, so it stays the same everywhere."
      >
        <Example title="Sizes">
          <Row>
            {(["xs", "sm", "md", "lg", "xl"] as const).map((size, index) => (
              <Avatar key={size} size={size} name={people[index]?.name ?? ""} />
            ))}
          </Row>
        </Example>
        <Example title="Group">
          <AvatarGroup label="Project members" people={people} />
        </Example>
      </Section>

      <Section
        id="cards"
        description="Hairline borders do the work. The second card is one large click target."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Sprint 24</CardTitle>
              <CardDescription>Ends Friday, 18 December</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              <p className="text-2xl font-semibold tabular-nums">
                64<span className="text-lg text-fg-subtle">%</span>
              </p>
              <Progress value={64} aria-label="Sprint 24 progress" />
            </CardContent>
            <CardFooter className="justify-between">
              <AvatarGroup label="Sprint members" people={people} max={3} size="sm" />
              <Button
                size="sm"
                variant="ghost"
                onClick={() => toast.info("Sprint 24 has 9 open tasks")}
              >
                View summary
              </Button>
            </CardFooter>
          </Card>
          <Card interactive>
            <CardHeader>
              <CardTitle>
                <CardLink onClick={() => toast("Mobile checkout selected")}>
                  Mobile checkout
                </CardLink>
              </CardTitle>
              <CardDescription>Let customers pay in two taps.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <StatusBadge status="in-progress" />
              <Badge>25 tasks</Badge>
            </CardContent>
          </Card>
        </div>
      </Section>

      <Section
        id="tabs"
        description="Arrow keys move between tabs. On a phone the list scrolls sideways and the page stays put."
      >
        {(["underline", "pill"] as const).map((variant) => (
          <Example key={variant} title={variant === "underline" ? "Underline" : "Pill"}>
            <Tabs defaultValue="Overview" variant={variant}>
              <TabsList aria-label={`Project views, ${variant}`}>
                {tabs.map((tab) => (
                  <TabsTrigger key={tab} value={tab} disabled={tab === "Settings"}>
                    {tab}
                  </TabsTrigger>
                ))}
              </TabsList>
              {tabs.map((tab) => (
                <TabsContent key={tab} value={tab} className="text-fg-muted">
                  The {tab.toLowerCase()} view.
                </TabsContent>
              ))}
            </Tabs>
          </Example>
        ))}
      </Section>

      <Section
        id="table"
        description="Sort by task, priority, or due date. Wide tables scroll inside their frame."
      >
        <TaskTable />
      </Section>
    </>
  );
}
