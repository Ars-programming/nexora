"use client";

import { format, parseISO } from "date-fns";
import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import {
  Checkbox,
  Field,
  Input,
  OptionSelect,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui";
import { taskLabelName } from "@/lib/domain/labels";
import {
  taskLabels,
  type MemberId,
  type Project,
  type Task,
  type UpdateTaskInput,
} from "@/lib/schemas";
import { useMember } from "@/stores";
import { TaskLabel } from "./task-label";
import { NOBODY, priorityOptions, statusOptions, useAssigneeOptions } from "./task-options";

type TaskPropertiesProps = {
  task: Task;
  project: Project;
  onChange: (changes: UpdateTaskInput) => void;
};

const MAX_LABELS = 6;

export function TaskProperties({ task, project, onChange }: TaskPropertiesProps) {
  const reporter = useMember(task.reporterId);
  const assignee = useMember(task.assigneeId);
  const options = useAssigneeOptions(project.id);
  // Someone who has left the project can still be on its finished work.
  const isListed = !assignee || options.some(({ value }) => value === assignee.id);
  const assignees = isListed
    ? options
    : [...options, { value: assignee.id as string, label: assignee.name }];

  return (
    <div className="mt-4 grid gap-4 sm:grid-cols-2">
      <Field label="Status">
        <OptionSelect
          value={task.status}
          options={statusOptions}
          onChange={(status) => onChange({ status })}
        />
      </Field>
      <Field label="Priority">
        <OptionSelect
          value={task.priority}
          options={priorityOptions}
          onChange={(priority) => onChange({ priority })}
        />
      </Field>
      <Field label="Assignee">
        <OptionSelect
          value={task.assigneeId ?? NOBODY}
          options={assignees}
          onChange={(id) => onChange({ assigneeId: id === NOBODY ? null : (id as MemberId) })}
        />
      </Field>
      <Field label="Estimate (points)">
        <Input
          key={task.estimate}
          type="number"
          min={0}
          max={21}
          defaultValue={task.estimate ?? ""}
          onBlur={({ target }) => {
            const estimate = target.value === "" ? null : Number(target.value);
            if (estimate === task.estimate) return;
            if (target.validity.valid) onChange({ estimate });
            else target.value = String(task.estimate ?? "");
          }}
        />
      </Field>
      <DateField
        label="Start date"
        value={task.startDate}
        onChange={(startDate) => onChange({ startDate })}
      />
      <DateField
        label="Due date"
        value={task.dueDate}
        onChange={(dueDate) => onChange({ dueDate })}
      />
      <div className="sm:col-span-2">
        <p className="text-sm font-medium">Labels</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          {task.labels.map((label) => (
            <TaskLabel key={label} label={label} />
          ))}
          <LabelPicker task={task} onChange={onChange} />
        </div>
      </div>
      <p className="text-sm text-fg-subtle sm:col-span-2">
        Added by {reporter?.name ?? "someone"} on {format(parseISO(task.createdAt), "MMM d, yyyy")}
      </p>
    </div>
  );
}

function DateField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string | null;
  onChange: (value: string | null) => void;
}): ReactNode {
  return (
    <Field label={label}>
      <Input
        key={value}
        type="date"
        defaultValue={value ?? ""}
        onBlur={({ target }) => {
          // An unfinished date reads as empty, but isn't valid.
          if (!target.validity.valid) target.value = value ?? "";
          else if (target.value !== (value ?? "")) onChange(target.value || null);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
      />
    </Field>
  );
}

function LabelPicker({ task, onChange }: Pick<TaskPropertiesProps, "task" | "onChange">) {
  const isFull = task.labels.length >= MAX_LABELS;
  return (
    <Popover>
      <PopoverTrigger className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-full border border-dashed border-border-strong px-2 text-xs text-fg-muted hover:text-fg">
        <Plus aria-hidden="true" className="size-3" />
        Edit labels
      </PopoverTrigger>
      <PopoverContent align="start" aria-label="Labels" className="max-h-72 w-52 overflow-y-auto">
        <div className="grid gap-3">
          {taskLabels.map((label) => {
            const isOn = task.labels.includes(label);
            return (
              <Field key={label} layout="inline" label={taskLabelName(label)}>
                <Checkbox
                  checked={isOn}
                  disabled={!isOn && isFull}
                  onCheckedChange={() =>
                    onChange({
                      labels: isOn
                        ? task.labels.filter((item) => item !== label)
                        : [...task.labels, label],
                    })
                  }
                />
              </Field>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
