"use client";

import { differenceInCalendarDays, parseISO } from "date-fns";
import Link from "next/link";
import type { ReactNode } from "react";
import { ChartCard, DonutChart, statusColors, Swatch } from "@/components/charts";
import {
  Avatar,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  PriorityIcon,
  Progress,
  statusMeta,
} from "@/components/ui";
import { DueDate } from "@/features/tasks/due-date";
import { TaskLink } from "@/features/tasks/task-link";
import { isOverdue } from "@/lib/domain/task";
import { useToday } from "@/lib/hooks/use-now";
import { memberPath } from "@/lib/routes";
import type { Project } from "@/lib/schemas";
import { formatDay, plural } from "@/lib/utils/format";
import {
  dueWithin,
  statusCounts,
  useMemberRecords,
  useProjectProgress,
  useProjectTasks,
  workloads,
} from "@/stores";

export function ProjectOverview({ project }: { project: Project }) {
  const today = useToday();
  const tasks = useProjectTasks(project.id);
  const members = useMemberRecords();
  const { done, total, percent } = useProjectProgress(project.id);

  const people = project.memberIds.flatMap((id) => members[id] ?? []);
  const counts = statusCounts(tasks);
  const next = dueWithin(tasks, today, 365).slice(0, 5);
  const overdue = tasks.filter((task) => isOverdue(task, today)).length;
  const daysLeft = differenceInCalendarDays(parseISO(project.dueDate), parseISO(today));

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>About</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="max-w-prose text-pretty text-fg-muted">
            {project.description || "No description yet."}
          </p>
          <dl className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-4">
            <Fact label="Started" value={formatDay(project.startDate, today)} />
            <Fact label="Due" value={formatDay(project.dueDate, today)} />
            <Fact
              label="Time left"
              value={
                project.status === "completed"
                  ? "Finished"
                  : daysLeft < 0
                    ? `${plural(-daysLeft, "day")} late`
                    : plural(daysLeft, "day")
              }
            />
            <Fact label="Overdue" value={plural(overdue, "task")} />
          </dl>
          <div className="mt-6 flex items-center gap-3">
            <Progress value={percent} aria-label="Progress" />
            <span className="shrink-0 text-sm text-fg-muted tabular-nums">
              {done} of {plural(total, "task")} done
            </span>
          </div>
        </CardContent>
      </Card>

      <ChartCard
        title="Tasks by status"
        className="lg:row-span-2"
        table={{
          head: ["Status", "Tasks"],
          rows: counts.map(({ status, count }) => [statusMeta[status].label, count]),
        }}
      >
        <DonutChart
          total={total}
          label="tasks"
          data={counts.map(({ status, count }) => ({
            name: statusMeta[status].label,
            value: count,
            color: statusColors[status],
          }))}
        />
        <ul className="mt-5 grid gap-2 text-sm">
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
        <CardHeader>
          <CardTitle>Coming up</CardTitle>
        </CardHeader>
        <CardContent>
          {next.length > 0 ? (
            <ul className="-my-2.5 divide-y divide-border">
              {next.map((task) => (
                <li key={task.id} className="flex items-start gap-3 py-2.5">
                  <PriorityIcon priority={task.priority} className="mt-0.5" />
                  <TaskLink task={task} className="min-w-0 flex-1" />
                  <DueDate task={task} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-fg-muted">No open task has a due date.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>People</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-3">
            {workloads(tasks, people, today).map(({ member, open }) => (
              <li key={member.id} className="flex items-center gap-3">
                <Avatar name={member.name} />
                <div className="min-w-0 flex-1">
                  <Link
                    href={memberPath(member)}
                    className="block truncate rounded-sm font-medium hover:underline"
                  >
                    {member.name}
                  </Link>
                  <p className="truncate text-sm text-fg-muted">
                    {member.id === project.leadId ? "Project lead" : member.title}
                  </p>
                </div>
                <span className="shrink-0 text-sm text-fg-muted tabular-nums">{open} open</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-fg-subtle">{label}</dt>
      <dd className="mt-0.5 font-medium">{value}</dd>
    </div>
  );
}
