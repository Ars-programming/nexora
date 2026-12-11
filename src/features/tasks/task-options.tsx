"use client";

import { UserRound } from "lucide-react";
import { Avatar, PriorityIcon, priorityMeta, StatusIcon, statusMeta } from "@/components/ui";
import type { Option } from "@/components/ui";
import { taskPriorities, taskStatuses, type ProjectId } from "@/lib/schemas";
import { useMemberRecords, useProject } from "@/stores";

export const statusOptions = taskStatuses.map((value) => ({
  value,
  label: statusMeta[value].label,
  icon: <StatusIcon status={value} />,
}));

export const priorityOptions = taskPriorities.map((value) => ({
  value,
  label: priorityMeta[value].label,
  icon: <PriorityIcon priority={value} />,
}));

/** Selects can't hold an empty value, so this stands for nobody. */
export const NOBODY = "none";

const nobody: Option = {
  value: NOBODY,
  label: "Unassigned",
  icon: <UserRound aria-hidden="true" className="size-4 text-fg-subtle" />,
};

/** Who can be given a project's tasks. */
export function useAssigneeOptions(projectId: ProjectId | undefined): Option[] {
  const project = useProject(projectId as ProjectId);
  const members = useMemberRecords();
  const people = (project?.memberIds ?? []).flatMap((id) => {
    const member = members[id];
    return member && member.deactivatedAt === null ? member : [];
  });
  return [
    nobody,
    ...people
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(({ id, name }) => ({
        value: id,
        label: name,
        icon: (
          <span aria-hidden="true">
            <Avatar name={name} size="xs" />
          </span>
        ),
      })),
  ];
}
