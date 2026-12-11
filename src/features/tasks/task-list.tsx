"use client";

import { ChevronLeft, ChevronRight, CircleCheckBig, SearchX } from "lucide-react";
import { useState } from "react";
import { ClearFilters, SearchFilter, SelectFilter } from "@/components/layout/filters";
import {
  Avatar,
  Button,
  Checkbox,
  EmptyState,
  PriorityBadge,
  PriorityIcon,
  priorityMeta,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSortHead,
} from "@/components/ui";
import { ProjectDot } from "@/features/projects/project-badges";
import { getTaskKey } from "@/lib/domain/task";
import { useToday } from "@/lib/hooks/use-now";
import { setQuery, useQuery } from "@/lib/hooks/use-query";
import type { Task, TaskId } from "@/lib/schemas";
import { plural } from "@/lib/utils/format";
import {
  openDialog,
  useActiveProjects,
  useCurrentMember,
  useMemberRecords,
  useProjectRecords,
  useTeam,
} from "@/stores";
import { BulkBar } from "./bulk-bar";
import { DueDate } from "./due-date";
import { dueFilters, filterTasks, parseSort, sortTasks, type TaskSort } from "./filter-tasks";
import { TaskActions } from "./task-actions";
import { TaskLink } from "./task-link";
import { NOBODY, priorityOptions, statusOptions } from "./task-options";

const PAGE_SIZE = 25;
const params = ["q", "status", "priority", "project", "assignee", "due"];

const columns: { sort: TaskSort; label: string }[] = [
  { sort: "title", label: "Task" },
  { sort: "status", label: "Status" },
  { sort: "priority", label: "Priority" },
  { sort: "project", label: "Project" },
  { sort: "assignee", label: "Assignee" },
  { sort: "due", label: "Due" },
];

type TaskListProps = {
  tasks: Task[];
  /** For a list where every task is in the same project. */
  hideProject?: boolean;
};

export function TaskList({ tasks, hideProject = false }: TaskListProps) {
  const today = useToday();
  const projects = useProjectRecords();
  const members = useMemberRecords();
  const me = useCurrentMember();
  const team = useTeam();
  const activeProjects = useActiveProjects();
  const [selected, setSelected] = useState<ReadonlySet<TaskId>>(new Set());
  const [searchKey, setSearchKey] = useState(0);

  const search = useQuery("q");
  const status = useQuery("status");
  const priority = useQuery("priority");
  const projectFilter = useQuery("project");
  const assignee = useQuery("assignee");
  const due = useQuery("due");
  const sortText = useQuery("sort");
  const pageText = useQuery("page");

  const project = hideProject ? "" : projectFilter;
  const shown = sortTasks(
    filterTasks(tasks, { search, status, priority, project, assignee, due }, { projects, today }),
    sortText,
    { projects, members },
  );
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number.parseInt(pageText, 10) || 1), pages);
  const rows = shown.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Anything filtered out or deleted isn't selected any more.
  const chosen = shown.filter(({ id }) => selected.has(id));
  const isAllChosen = rows.length > 0 && rows.every(({ id }) => selected.has(id));
  const toggle = (ids: TaskId[], isOn: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      for (const id of ids) {
        if (isOn) next.add(id);
        else next.delete(id);
      }
      return next;
    });

  const { sort, isDescending } = parseSort(sortText);
  const isMine = assignee !== "" && assignee === me?.id;

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <SearchFilter key={searchKey} label="Search tasks" />
        <Button
          variant="secondary"
          aria-pressed={isMine}
          className="aria-pressed:border-accent"
          onClick={() => setQuery({ assignee: isMine ? null : (me?.id ?? null) })}
        >
          My tasks
        </Button>
        <SelectFilter label="Status" param="status" all="Any status" options={statusOptions} />
        <SelectFilter
          label="Priority"
          param="priority"
          all="Any priority"
          options={priorityOptions}
        />
        {hideProject ? null : (
          <SelectFilter
            label="Project"
            param="project"
            all="Any project"
            options={activeProjects.map(({ key, name }) => ({
              value: key.toLowerCase(),
              label: name,
            }))}
          />
        )}
        <SelectFilter
          label="Assignee"
          param="assignee"
          all="Anyone"
          options={[
            { value: NOBODY, label: "Unassigned" },
            ...team.map(({ id, name }) => ({ value: id as string, label: name })),
          ]}
        />
        <SelectFilter label="Due" param="due" all="Any due date" options={dueFilters} />
        <ClearFilters params={params} onClear={() => setSearchKey((key) => key + 1)} />
      </div>

      {rows.length === 0 ? (
        tasks.length === 0 ? (
          <EmptyState
            icon={<CircleCheckBig />}
            title="No tasks yet"
            description="Break the work into tasks, and they will show up here."
            action={<Button onClick={() => openDialog({ type: "task" })}>New task</Button>}
          />
        ) : (
          <EmptyState
            icon={<SearchX />}
            title="No tasks match"
            description="Try a different search, or clear the filters."
          />
        )
      ) : (
        <>
          <div className="max-md:hidden">
            <Table label="Tasks">
              <TableHeader>
                <tr>
                  <TableHead className="w-10 pr-0">
                    <Checkbox
                      aria-label="Select all on this page"
                      checked={
                        isAllChosen
                          ? true
                          : rows.some(({ id }) => selected.has(id))
                            ? "indeterminate"
                            : false
                      }
                      onCheckedChange={() =>
                        toggle(
                          rows.map(({ id }) => id),
                          !isAllChosen,
                        )
                      }
                    />
                  </TableHead>
                  {columns
                    .filter((column) => !hideProject || column.sort !== "project")
                    .map((column) => {
                      const isSorted = column.sort === sort;
                      return (
                        <TableSortHead
                          key={column.sort}
                          direction={!isSorted ? "none" : isDescending ? "descending" : "ascending"}
                          onSort={() =>
                            setQuery({
                              sort: isSorted && !isDescending ? `-${column.sort}` : column.sort,
                            })
                          }
                        >
                          {column.label}
                        </TableSortHead>
                      );
                    })}
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </tr>
              </TableHeader>
              <TableBody>
                {rows.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    hideProject={hideProject}
                    isSelected={selected.has(task.id)}
                    onSelect={(isOn) => toggle([task.id], isOn)}
                  />
                ))}
              </TableBody>
            </Table>
          </div>
          <ul className="grid gap-2 md:hidden">
            {rows.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                isSelected={selected.has(task.id)}
                onSelect={(isOn) => toggle([task.id], isOn)}
              />
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between gap-4 text-sm text-fg-muted">
            <p role="status" className="tabular-nums">
              {(page - 1) * PAGE_SIZE + 1}–{(page - 1) * PAGE_SIZE + rows.length} of{" "}
              {plural(shown.length, "task")}
            </p>
            {pages > 1 ? (
              <nav aria-label="Pages" className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={page === 1}
                  onClick={() => setQuery({ page: String(page - 1) })}
                >
                  <ChevronLeft aria-hidden="true" />
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={page === pages}
                  onClick={() => setQuery({ page: String(page + 1) })}
                >
                  Next
                  <ChevronRight aria-hidden="true" />
                </Button>
              </nav>
            ) : null}
          </div>
        </>
      )}

      {chosen.length > 0 ? <BulkBar tasks={chosen} onClear={() => setSelected(new Set())} /> : null}
    </>
  );
}

type RowProps = { task: Task; isSelected: boolean; onSelect: (isOn: boolean) => void };

function TaskRow({ task, isSelected, onSelect, hideProject }: RowProps & { hideProject: boolean }) {
  const project = useProjectRecords()[task.projectId];
  const members = useMemberRecords();
  const assignee = task.assigneeId ? members[task.assigneeId] : undefined;
  if (!project) return null;
  const key = getTaskKey(task, project);
  return (
    <TableRow data-selected={isSelected}>
      <TableCell className="pr-0">
        <Checkbox
          aria-label={`Select ${key}`}
          checked={isSelected}
          onCheckedChange={(checked) => onSelect(checked === true)}
        />
      </TableCell>
      <TableCell className="max-w-96 min-w-56">
        <span className="flex items-center gap-3">
          <span className="w-14 shrink-0 text-meta text-fg-subtle">{key}</span>
          <TaskLink task={task} className="truncate font-medium" />
        </span>
      </TableCell>
      <TableCell>
        <StatusBadge status={task.status} />
      </TableCell>
      <TableCell>
        <PriorityBadge priority={task.priority} />
      </TableCell>
      {hideProject ? null : (
        <TableCell>
          <span className="flex items-center gap-2">
            <ProjectDot color={project.color} />
            {project.name}
          </span>
        </TableCell>
      )}
      <TableCell>
        {assignee ? (
          <span className="inline-flex items-center gap-2">
            <Avatar name={assignee.name} size="sm" />
            <span aria-hidden="true">{assignee.name}</span>
          </span>
        ) : (
          <span className="text-fg-subtle">Unassigned</span>
        )}
      </TableCell>
      <TableCell>
        <DueDate task={task} />
      </TableCell>
      <TableCell className="text-right">
        <TaskActions task={task} />
      </TableCell>
    </TableRow>
  );
}

function TaskItem({ task, isSelected, onSelect }: RowProps) {
  const project = useProjectRecords()[task.projectId];
  const members = useMemberRecords();
  const assignee = task.assigneeId ? members[task.assigneeId] : undefined;
  if (!project) return null;
  const key = getTaskKey(task, project);
  return (
    <li className="flex items-start gap-3 rounded-md border border-border bg-surface-1 p-3 shadow-sm">
      <span className="mt-0.5">
        <Checkbox
          aria-label={`Select ${key}`}
          checked={isSelected}
          onCheckedChange={(checked) => onSelect(checked === true)}
        />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-meta text-fg-subtle">
          <ProjectDot color={project.color} className="size-2" />
          {key}
        </p>
        <TaskLink task={task} className="mt-0.5 block font-medium" />
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
          <StatusBadge status={task.status} />
          <PriorityIcon priority={task.priority} />
          <span className="sr-only">{priorityMeta[task.priority].label} priority</span>
          <DueDate task={task} />
          {assignee ? <Avatar name={assignee.name} size="xs" className="ml-auto" /> : null}
        </div>
      </div>
      <TaskActions task={task} className="-mt-1 -mr-1" />
    </li>
  );
}
