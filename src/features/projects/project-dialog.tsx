"use client";

import { useRouter } from "next/navigation";
import { useId } from "react";
import {
  Button,
  Checkbox,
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
  toOptions,
} from "@/components/ui";
import {
  colorOf,
  projectColorLabels,
  projectHealthLabels,
  projectStatusLabels,
} from "@/lib/domain/labels";
import { useForm } from "@/lib/hooks/use-form";
import { useToday } from "@/lib/hooks/use-now";
import { projectPath } from "@/lib/routes";
import {
  projectColors,
  projectHealths,
  projectStatuses,
  type MemberId,
  type Project,
} from "@/lib/schemas";
import {
  closeDialog,
  createProject,
  updateProject,
  useCurrentMember,
  useProjectRecords,
  useProjects,
  useTeam,
  useUiStore,
} from "@/stores";
import { suggestKey } from "./suggest-key";

export function ProjectDialog() {
  const dialog = useUiStore((state) => (state.dialog?.type === "project" ? state.dialog : null));
  const projects = useProjectRecords();
  const project = dialog?.id ? projects[dialog.id] : undefined;

  return (
    <Dialog open={dialog !== null} onOpenChange={(open) => (open ? null : closeDialog())}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>{project ? "Edit project" : "New project"}</DialogTitle>
          <DialogDescription>
            {project
              ? "Changes are saved for everyone on the project."
              : "You can change everything but the key later."}
          </DialogDescription>
        </DialogHeader>
        <ProjectForm key={project?.id ?? "new"} project={project} />
      </DialogContent>
    </Dialog>
  );
}

function ProjectForm({ project }: { project?: Project }) {
  const formId = useId();
  const router = useRouter();
  const today = useToday();
  const me = useCurrentMember();
  const team = useTeam();
  const takenKeys = useProjects().map(({ key }) => key);

  const { values, set, errors, isSaving, submit } = useForm({
    name: project?.name ?? "",
    key: project?.key ?? "",
    description: project?.description ?? "",
    status: project?.status ?? "planning",
    health: project?.health ?? "on-track",
    color: project?.color ?? "chart-1",
    leadId: project?.leadId ?? (me?.id as MemberId),
    memberIds: project?.memberIds ?? (me ? [me.id] : []),
    startDate: project?.startDate ?? today,
    dueDate: project?.dueDate ?? "",
  });

  const save = async () => {
    const { key, ...changes } = values;
    const saved = await submit(() =>
      project
        ? updateProject(project.id, changes)
        : createProject({ ...changes, key: key || suggestKey(values.name, takenKeys) }),
    );
    if (!saved) return;
    closeDialog();
    toast.success(project ? "Project saved" : "Project created");
    if (!project) router.push(projectPath(saved));
  };

  const toggleMember = (id: MemberId, isOn: boolean) =>
    set(
      "memberIds",
      isOn ? [...values.memberIds, id] : values.memberIds.filter((member) => member !== id),
    );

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
          <Field label="Name" error={errors.name}>
            <Input value={values.name} onChange={(event) => set("name", event.target.value)} />
          </Field>
          {project ? (
            <Field label="Key" description="Task numbers depend on it, so it can’t change.">
              <Input value={values.key} disabled />
            </Field>
          ) : (
            <Field
              label="Key"
              description="Starts every task number, such as WEB-12."
              error={errors.key}
            >
              <Input
                value={values.key}
                maxLength={5}
                placeholder={suggestKey(values.name, takenKeys)}
                className="uppercase placeholder:normal-case"
                onChange={(event) => set("key", event.target.value)}
              />
            </Field>
          )}
          <Field label="Description" error={errors.description} className="sm:col-span-2">
            <Textarea
              value={values.description}
              onChange={(event) => set("description", event.target.value)}
            />
          </Field>
          <Field label="Status">
            <OptionSelect
              value={values.status}
              options={toOptions(projectStatuses, projectStatusLabels)}
              onChange={(status) => set("status", status)}
            />
          </Field>
          <Field label="Health">
            <OptionSelect
              value={values.health}
              options={toOptions(projectHealths, projectHealthLabels)}
              onChange={(health) => set("health", health)}
            />
          </Field>
          <Field label="Start date" error={dateMessage(errors.startDate)}>
            <Input
              type="date"
              value={values.startDate}
              onChange={(event) => set("startDate", event.target.value)}
            />
          </Field>
          <Field label="Due date" error={dateMessage(errors.dueDate)}>
            <Input
              type="date"
              value={values.dueDate}
              onChange={(event) => set("dueDate", event.target.value)}
            />
          </Field>
          <Field label="Lead" error={errors.leadId}>
            <OptionSelect
              value={values.leadId}
              options={team.map(({ id, name }) => ({ value: id, label: name }))}
              onChange={(id) => {
                const leadId = id as MemberId;
                set("leadId", leadId);
                // Whoever leads the project is on it.
                if (!values.memberIds.includes(leadId)) toggleMember(leadId, true);
              }}
            />
          </Field>
          <fieldset>
            <legend className="text-sm font-medium">Color</legend>
            <div className="mt-2.5 flex gap-3">
              {projectColors.map((color) => (
                <label key={color} className="relative cursor-pointer">
                  <input
                    type="radio"
                    name={`${formId}-color`}
                    checked={values.color === color}
                    onChange={() => set("color", color)}
                    className="peer sr-only"
                  />
                  <span className="sr-only">{projectColorLabels[color]}</span>
                  <span
                    aria-hidden="true"
                    className="block size-6 rounded-full ring-offset-2 ring-offset-surface-1 peer-checked:ring-2 peer-checked:ring-fg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-ring"
                    style={{ backgroundColor: colorOf({ color }) }}
                  />
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="sm:col-span-2">
            <legend className="text-sm font-medium">Members</legend>
            <div className="mt-2 grid gap-x-4 gap-y-3 rounded-sm border border-border p-3 sm:grid-cols-2">
              {team.map(({ id, name }) => (
                <Field key={id} label={name} layout="inline">
                  <Checkbox
                    checked={values.memberIds.includes(id)}
                    disabled={id === values.leadId}
                    onCheckedChange={(checked) => toggleMember(id, checked === true)}
                  />
                </Field>
              ))}
            </div>
            {errors.memberIds ? (
              <p role="alert" className="mt-1.5 text-sm text-danger-fg">
                {errors.memberIds}
              </p>
            ) : null}
          </fieldset>
        </form>
      </DialogBody>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="secondary">Cancel</Button>
        </DialogClose>
        <Button type="submit" form={formId} loading={isSaving}>
          {project ? "Save changes" : "Create project"}
        </Button>
      </DialogFooter>
    </>
  );
}

/** An empty date field fails as a bad format, which isn't how a person would put it. */
function dateMessage(message: string | undefined): string | undefined {
  return message?.startsWith("Invalid") ? "Choose a date." : message;
}
