import type { Project } from "@/lib/schemas";

export function projectPath({ key }: Pick<Project, "key">): string {
  return `/projects/${key.toLowerCase()}`;
}
