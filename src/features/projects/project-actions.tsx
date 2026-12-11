"use client";

import { Archive, ArchiveRestore, Ellipsis, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  ConfirmDialog,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  IconButton,
  toast,
} from "@/components/ui";
import { attempt } from "@/lib/attempt";
import { deleteWithUndo } from "@/lib/delete-with-undo";
import type { Project } from "@/lib/schemas";
import { plural } from "@/lib/utils/format";
import { deleteProject, openDialog, updateProject, useProjectProgress } from "@/stores";

type ProjectActionsProps = {
  project: Project;
  /** Runs as the project goes, so that a page about it can leave first. */
  onDelete?: () => void;
};

export function ProjectActions({ project, onDelete }: ProjectActionsProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const { total } = useProjectProgress(project.id);

  const setArchived = async (archived: boolean) => {
    if (!(await attempt(() => updateProject(project.id, { archived })))) return;
    toast.success(archived ? "Project archived" : "Project restored", {
      action: {
        label: "Undo",
        onClick: () => void attempt(() => updateProject(project.id, { archived: !archived })),
      },
    });
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton size="icon-sm" aria-label={`Actions for ${project.name}`}>
            <Ellipsis aria-hidden="true" />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => openDialog({ type: "project", id: project.id })}>
            <Pencil aria-hidden="true" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => void setArchived(!project.archived)}>
            {project.archived ? (
              <ArchiveRestore aria-hidden="true" />
            ) : (
              <Archive aria-hidden="true" />
            )}
            {project.archived ? "Restore" : "Archive"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem tone="danger" onSelect={() => setIsConfirming(true)}>
            <Trash2 aria-hidden="true" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={`Delete ${project.name}?`}
        description={`This also deletes its ${plural(total, "task")}, with all their comments.`}
        action="Delete project"
        onConfirm={() => {
          setIsConfirming(false);
          onDelete?.();
          void deleteWithUndo(() => deleteProject(project.id), `${project.name} deleted`);
        }}
      />
    </>
  );
}
