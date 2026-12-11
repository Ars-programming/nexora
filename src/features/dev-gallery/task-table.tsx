"use client";

import { useState } from "react";
import {
  Avatar,
  PriorityBadge,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSortHead,
  taskPriorities,
  type SortDirection,
  type TaskPriority,
  type TaskStatus,
} from "@/components/ui";

type Row = {
  id: string;
  title: string;
  assignee: string;
  status: TaskStatus;
  priority: TaskPriority;
  due: string;
};

// Gallery sample only. Real mock data arrives with the data layer.
const rows: Row[] = [
  {
    id: "NEX-128",
    title: "Audit the checkout flow",
    assignee: "Maya Lindqvist",
    status: "in-progress",
    priority: "urgent",
    due: "2026-12-14",
  },
  {
    id: "NEX-131",
    title: "Write empty-state copy",
    assignee: "Tomás Herrera",
    status: "in-review",
    priority: "medium",
    due: "2026-12-16",
  },
  {
    id: "NEX-117",
    title: "Migrate billing webhooks",
    assignee: "Priya Raman",
    status: "todo",
    priority: "high",
    due: "2026-12-18",
  },
  {
    id: "NEX-109",
    title: "Refresh onboarding emails",
    assignee: "Jonas Weber",
    status: "done",
    priority: "low",
    due: "2026-12-09",
  },
  {
    id: "NEX-140",
    title: "Plan the Q1 research sprint",
    assignee: "Aiko Tanaka",
    status: "backlog",
    priority: "medium",
    due: "2027-01-08",
  },
];

type SortKey = "title" | "priority" | "due";

const compare: Record<SortKey, (a: Row, b: Row) => number> = {
  title: (a, b) => a.title.localeCompare(b.title),
  priority: (a, b) => taskPriorities.indexOf(a.priority) - taskPriorities.indexOf(b.priority),
  due: (a, b) => a.due.localeCompare(b.due),
};

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  timeZone: "UTC",
});

export function TaskTable() {
  const [sort, setSort] = useState<{ key: SortKey; direction: SortDirection }>({
    key: "due",
    direction: "ascending",
  });

  const sign = sort.direction === "descending" ? -1 : 1;
  const sorted = rows.toSorted((a, b) => sign * compare[sort.key](a, b));

  const sortProps = (key: SortKey) => ({
    direction: sort.key === key ? sort.direction : ("none" as const),
    onSort: () =>
      setSort({
        key,
        direction: sort.key === key && sort.direction === "ascending" ? "descending" : "ascending",
      }),
  });

  return (
    <Table label="Sample tasks" containerClassName="max-h-80">
      <TableHeader>
        <TableRow>
          <TableHead>ID</TableHead>
          <TableSortHead {...sortProps("title")}>Task</TableSortHead>
          <TableHead>Assignee</TableHead>
          <TableHead>Status</TableHead>
          <TableSortHead {...sortProps("priority")}>Priority</TableSortHead>
          <TableSortHead {...sortProps("due")}>Due</TableSortHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((row) => (
          <TableRow key={row.id}>
            <TableCell className="text-meta text-fg-subtle">{row.id}</TableCell>
            <TableCell className="font-medium">{row.title}</TableCell>
            <TableCell>
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="contents">
                  <Avatar name={row.assignee} size="sm" />
                </span>
                {row.assignee}
              </span>
            </TableCell>
            <TableCell>
              <StatusBadge status={row.status} />
            </TableCell>
            <TableCell>
              <PriorityBadge priority={row.priority} />
            </TableCell>
            <TableCell className="text-meta text-fg-muted">
              {dateFormat.format(new Date(row.due))}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
