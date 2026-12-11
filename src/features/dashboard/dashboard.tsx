"use client";

import { format, parseISO } from "date-fns";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import {
  ChartCard,
  DonutChart,
  statusColors,
  Swatch,
  WeeklyChart,
  weeklyColors,
  WorkloadChart,
  workloadColors,
} from "@/components/charts";
import { PageHeader } from "@/components/layout/page-header";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  PriorityIcon,
  Progress,
  statusMeta,
} from "@/components/ui";
import { ActivityFeed } from "@/features/activity/activity-feed";
import { ProjectDot, ProjectHealthLabel } from "@/features/projects/project-badges";
import { DueDate } from "@/features/tasks/due-date";
import { TaskLink } from "@/features/tasks/task-link";
import { useNow, useToday } from "@/lib/hooks/use-now";
import { projectPath } from "@/lib/routes";
import type { Project, Task } from "@/lib/schemas";
import { plural } from "@/lib/utils/format";
import {
  dueWithin,
  openDialog,
  statusCounts,
  useActiveProjects,
  useActiveTasks,
  useCurrentMember,
  useProjectProgress,
  useProjectRecords,
  useRecentActivity,
  useTeam,
  weeklyTasks,
  workloads,
} from "@/stores";
import { Kpis } from "./kpis";

function greeting(now: number): string {
  const hour = new Date(now).getHours();
  if (hour < 5) return "Good evening";
  if (hour < 12) return "Good morning";
  return hour < 18 ? "Good afternoon" : "Good evening";
}

export function Dashboard() {
  const now = useNow();
  const today = useToday();
  const member = useCurrentMember();
  const projects = useActiveProjects();
  const tasks = useActiveTasks();
  const team = useTeam();
  const activity = useRecentActivity(undefined, 6);

  const weeks = useMemo(() => weeklyTasks(tasks, new Date(`${today}T12:00`)), [tasks, today]);
  const counts = useMemo(() => statusCounts(tasks), [tasks]);
  const busiest = useMemo(() => workloads(tasks, team, today).slice(0, 8), [tasks, team, today]);
  const mine = useMemo(
    () =>
      dueWithin(
        tasks.filter((task) => task.assigneeId === member?.id),
        today,
        30,
      ).slice(0, 5),
    [tasks, member, today],
  );
  const underWay = projects.filter(({ status }) => status === "active" || status === "planning");

  const weekly = weeks.map(({ start, ...week }) => ({
    ...week,
    label: format(parseISO(start), "MMM d"),
  }));
  const load = busiest.map(({ member: { name }, open, overdue }) => ({
    name: name.split(" ")[0] ?? name,
    onTime: open - overdue,
    overdue,
  }));

  return (
    <>
      <PageHeader
        title={`${greeting(now)}, ${member?.name.split(" ")[0] ?? "there"}`}
        description={format(parseISO(today), "EEEE, MMMM d")}
        actions={
          <Button onClick={() => openDialog({ type: "project" })}>
            <Plus aria-hidden="true" />
            New project
          </Button>
        }
      />

      <Kpis projects={projects} tasks={tasks} weeks={weeks} today={today} />

      <div className="mt-4 grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <ChartCard
          title="Work done"
          description="Tasks created and completed, by week"
          className="lg:col-span-2"
          legend={[
            { label: "Created", color: weeklyColors.created },
            { label: "Completed", color: weeklyColors.completed },
          ]}
          table={{
            head: ["Week of", "Created", "Completed"],
            rows: weekly.map((week) => [week.label, week.created, week.completed]),
          }}
        >
          <WeeklyChart data={weekly} />
        </ChartCard>

        <ChartCard
          title="Tasks by status"
          table={{
            head: ["Status", "Tasks"],
            rows: counts.map(({ status, count }) => [statusMeta[status].label, count]),
          }}
        >
          <DonutChart
            total={tasks.length}
            label="tasks"
            data={counts.map(({ status, count }) => ({
              name: statusMeta[status].label,
              value: count,
              color: statusColors[status],
            }))}
          />
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
            {counts.map(({ status, count }) => (
              <li key={status} className="flex items-center gap-2 text-fg-muted">
                <Swatch color={statusColors[status]} />
                {statusMeta[status].label}
                <span className="ml-auto font-medium text-fg tabular-nums">{count}</span>
              </li>
            ))}
          </ul>
        </ChartCard>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Your next tasks</CardTitle>
            <Button asChild variant="link" size="sm">
              <Link href={`/tasks?assignee=${member?.id ?? ""}`}>
                View all<span className="sr-only"> your tasks</span>
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <MyTasks tasks={mine} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Projects under way</CardTitle>
            <Button asChild variant="link" size="sm">
              <Link href="/projects">
                View all<span className="sr-only"> projects</span>
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-4">
              {underWay.map((project) => (
                <ProjectRow key={project.id} project={project} />
              ))}
            </ul>
            {underWay.length === 0 ? (
              <p className="text-fg-muted">Start a project, and it will show up here.</p>
            ) : null}
          </CardContent>
        </Card>

        <ChartCard
          title="Workload"
          description="Open tasks, busiest first"
          className="max-xl:lg:col-span-2"
          legend={[
            { label: "On time", color: workloadColors.onTime },
            { label: "Overdue", color: workloadColors.overdue },
          ]}
          table={{
            head: ["Person", "On time", "Overdue"],
            rows: busiest.map(({ member: person, open, overdue }) => [
              person.name,
              open - overdue,
              overdue,
            ]),
          }}
        >
          <WorkloadChart data={load} />
        </ChartCard>

        <Card className="lg:col-span-2 xl:col-span-3">
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ActivityFeed records={activity} />
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function MyTasks({ tasks }: { tasks: Task[] }) {
  const projects = useProjectRecords();
  if (tasks.length === 0) {
    return <p className="text-fg-muted">Nothing is due in the next 30 days.</p>;
  }
  return (
    <ul className="-my-3 divide-y divide-border">
      {tasks.map((task) => {
        const project = projects[task.projectId];
        return (
          <li key={task.id} className="flex items-start gap-3 py-3">
            <PriorityIcon priority={task.priority} className="mt-0.5" />
            <div className="min-w-0 flex-1">
              <TaskLink task={task} className="font-medium" />
              {project ? (
                <p className="mt-0.5 flex items-center gap-2 text-sm text-fg-muted">
                  <ProjectDot color={project.color} className="size-2" />
                  <span className="truncate">{project.name}</span>
                </p>
              ) : null}
            </div>
            <DueDate task={task} />
          </li>
        );
      })}
    </ul>
  );
}

function ProjectRow({ project }: { project: Project }) {
  const { done, total, percent } = useProjectProgress(project.id);
  return (
    <li>
      <div className="mb-2 flex items-center gap-2">
        <ProjectDot color={project.color} />
        <Link
          href={projectPath(project)}
          className="min-w-0 truncate rounded-sm font-medium hover:underline"
        >
          {project.name}
        </Link>
        <span className="ml-auto shrink-0">
          <ProjectHealthLabel project={project} />
        </span>
      </div>
      <div className="flex items-center gap-3">
        <Progress value={percent} aria-label={`${project.name} progress`} />
        <span className="w-12 shrink-0 text-right text-sm text-fg-muted tabular-nums">
          <span className="sr-only">{`${done} of ${plural(total, "task")} done`}</span>
          <span aria-hidden="true">
            {done}/{total}
          </span>
        </span>
      </div>
    </li>
  );
}
