"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { getTaskKey } from "@/lib/domain/task";
import { setQuery } from "@/lib/hooks/use-query";
import { projectPath } from "@/lib/routes";
import type { Task } from "@/lib/schemas";
import { cn } from "@/lib/utils/cn";
import { useProject } from "@/stores";

type TaskLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { task: Task };

/** Opens a task on top of the current page. In a new tab, it opens on its project. */
export function TaskLink({ task, className, children, onClick, ...props }: TaskLinkProps) {
  const project = useProject(task.projectId);
  if (!project) return null;
  const key = getTaskKey(task, project);
  return (
    <Link
      href={`${projectPath(project)}?task=${key}`}
      prefetch={false}
      scroll={false}
      className={cn("rounded-sm hover:underline", className)}
      onClick={(event) => {
        onClick?.(event);
        if (event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        setQuery({ task: key }, "push");
      }}
      {...props}
    >
      {children ?? task.title}
    </Link>
  );
}
