"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { projectPath } from "@/lib/routes";
import type { Task } from "@/lib/schemas";
import { cn } from "@/lib/utils/cn";
import { useProject } from "@/stores";

export function TaskLink({
  task,
  className,
  children,
}: {
  task: Task;
  className?: string;
  children?: ReactNode;
}) {
  const project = useProject(task.projectId);
  if (!project) return null;
  return (
    <Link href={projectPath(project)} className={cn("rounded-sm hover:underline", className)}>
      {children ?? task.title}
    </Link>
  );
}
