import type { Member, Project } from "@/lib/schemas";

export function memberPath({ id }: Pick<Member, "id">): string {
  return `/team/${id}`;
}

export function projectPath({ key }: Pick<Project, "key">): string {
  return `/projects/${key.toLowerCase()}`;
}
