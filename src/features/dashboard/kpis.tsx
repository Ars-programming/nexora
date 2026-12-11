import { CircleCheckBig, Clock, FolderKanban, ListTodo, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Sparkline } from "@/components/charts";
import { Card, CountUp } from "@/components/ui";
import { isOverdue } from "@/lib/domain/task";
import type { Project, Task } from "@/lib/schemas";
import { dueWithin, type Week } from "@/stores";

type KpisProps = { projects: Project[]; tasks: Task[]; weeks: Week[]; today: string };

export function Kpis({ projects, tasks, weeks, today }: KpisProps) {
  const active = projects.filter(({ status }) => status === "active");
  const needHelp = active.filter(({ health }) => health !== "on-track").length;
  const open = tasks.filter(({ status }) => status !== "done");
  const overdue = open.filter((task) => isOverdue(task, today)).length;
  const dueSoon = dueWithin(open, today, 7).length - overdue;
  const thisWeek = weeks.at(-1)?.completed ?? 0;
  const change = thisWeek - (weeks.at(-2)?.completed ?? 0);

  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <Kpi
        label="Active projects"
        href="/projects?status=active"
        value={active.length}
        icon={FolderKanban}
        note={needHelp > 0 ? `${needHelp} not on track` : "All on track"}
      />
      <Kpi
        label="Open tasks"
        href="/tasks"
        value={open.length}
        icon={ListTodo}
        note={`${dueSoon} due in the next 7 days`}
      />
      <Kpi
        label="Completed this week"
        href="/tasks?status=done"
        value={thisWeek}
        icon={CircleCheckBig}
        note={
          change === 0
            ? "Same as last week"
            : `${Math.abs(change)} ${change > 0 ? "more" : "fewer"} than last week`
        }
        chart={<Sparkline values={weeks.map(({ completed }) => completed)} />}
      />
      <Kpi
        label="Overdue"
        href="/tasks?due=overdue"
        value={overdue}
        icon={Clock}
        note={overdue > 0 ? "Past their due date" : "Nothing is late"}
      />
    </ul>
  );
}

function Kpi({
  label,
  href,
  value,
  icon: Icon,
  note,
  chart,
}: {
  label: string;
  href: string;
  value: number;
  icon: LucideIcon;
  note: string;
  chart?: ReactNode;
}) {
  return (
    <li>
      <Card interactive className="h-full p-(--card-padding)">
        <p className="flex items-center justify-between text-fg-muted">
          <Link
            href={href}
            data-slot="card-link"
            className="outline-none after:absolute after:inset-0 after:rounded-md"
          >
            {label}
          </Link>
          <Icon aria-hidden="true" className="size-4 text-fg-subtle" />
        </p>
        <div className="mt-2 flex items-end justify-between gap-3">
          <p className="text-2xl font-semibold tabular-nums">
            <CountUp value={value} />
          </p>
          <div className="max-sm:hidden">{chart}</div>
        </div>
        <p className="mt-1 text-sm text-fg-muted">{note}</p>
      </Card>
    </li>
  );
}
