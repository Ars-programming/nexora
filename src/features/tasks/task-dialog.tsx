"use client";

import { useId } from "react";
import {
  Button,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  Input,
  OptionSelect,
  Textarea,
  toast,
} from "@/components/ui";
import { getTaskKey } from "@/lib/domain/task";
import { useForm } from "@/lib/hooks/use-form";
import { setQuery } from "@/lib/hooks/use-query";
import type { MemberId, TaskPriority, TaskStatus } from "@/lib/schemas";
import { closeDialog, createTask, useActiveProjects, useUiStore, type OpenDialog } from "@/stores";
import { NOBODY, priorityOptions, statusOptions, useAssigneeOptions } from "./task-options";

type Defaults = Extract<OpenDialog, { type: "task" }>;

export function TaskDialog() {
  const dialog = useUiStore((state) => (state.dialog?.type === "task" ? state.dialog : null));
  return (
    <Dialog open={dialog !== null} onOpenChange={(open) => (open ? null : closeDialog())}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>New task</DialogTitle>
          <DialogDescription>Only the title is required.</DialogDescription>
        </DialogHeader>
        {dialog ? <TaskForm defaults={dialog} /> : null}
      </DialogContent>
    </Dialog>
  );
}

function TaskForm({ defaults }: { defaults: Defaults }) {
  const formId = useId();
  const projects = useActiveProjects();
  const { values, set, errors, isSaving, submit } = useForm({
    title: "",
    description: "",
    projectId: defaults.projectId ?? projects[0]?.id,
    status: defaults.status ?? ("todo" as TaskStatus),
    priority: "medium" as TaskPriority,
    assigneeId: null as MemberId | null,
    dueDate: defaults.dueDate ?? "",
  });
  const assignees = useAssigneeOptions(values.projectId);
  const project = projects.find(({ id }) => id === values.projectId);

  if (!project) {
    return (
      <DialogBody>
        <p className="text-fg-muted">Every task belongs to a project, so create one first.</p>
      </DialogBody>
    );
  }

  const save = async () => {
    const task = await submit((current) =>
      createTask({ ...current, projectId: project.id, dueDate: current.dueDate || null }),
    );
    if (!task) return;
    closeDialog();
    const key = getTaskKey(task, project);
    toast.success(`${key} created`, {
      action: { label: "Open", onClick: () => setQuery({ task: key }, "push") },
    });
  };

  return (
    <>
      <DialogBody>
        <form
          id={formId}
          noValidate
          className="grid gap-5 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <Field label="Title" error={errors.title} className="sm:col-span-2">
            <Input
              value={values.title}
              placeholder="What needs to be done?"
              onChange={(event) => set("title", event.target.value)}
            />
          </Field>
          <Field label="Description" error={errors.description} className="sm:col-span-2">
            <Textarea
              value={values.description}
              onChange={(event) => set("description", event.target.value)}
            />
          </Field>
          <Field label="Project">
            <OptionSelect
              value={project.id}
              options={projects.map(({ id, name }) => ({ value: id, label: name }))}
              onChange={(id) => {
                set("projectId", id);
                // They may not be on the new project.
                set("assigneeId", null);
              }}
            />
          </Field>
          <Field label="Status">
            <OptionSelect
              value={values.status}
              options={statusOptions}
              onChange={(status) => set("status", status)}
            />
          </Field>
          <Field label="Assignee" error={errors.assigneeId}>
            <OptionSelect
              value={values.assigneeId ?? NOBODY}
              options={assignees}
              onChange={(id) => set("assigneeId", id === NOBODY ? null : (id as MemberId))}
            />
          </Field>
          <Field label="Priority">
            <OptionSelect
              value={values.priority}
              options={priorityOptions}
              onChange={(priority) => set("priority", priority)}
            />
          </Field>
          <Field label="Due date" error={errors.dueDate}>
            <Input
              type="date"
              value={values.dueDate}
              onChange={(event) => set("dueDate", event.target.value)}
            />
          </Field>
        </form>
      </DialogBody>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="secondary">Cancel</Button>
        </DialogClose>
        <Button type="submit" form={formId} loading={isSaving}>
          Create task
        </Button>
      </DialogFooter>
    </>
  );
}
