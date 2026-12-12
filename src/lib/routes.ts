import type { Member, Project } from "@/lib/schemas";

export function memberPath({ id }: Pick<Member, "id">): string {
  return `/team/${id}`;
}

export function projectPath({ key }: Pick<Project, "key">): string {
  return `/projects/${key.toLowerCase()}`;
}

/**
 * Whether an address could name a project: keys are 2 to 5 letters. Projects live in the
 * visitor's browser, so the server can only turn away addresses no project could have.
 */
export function isProjectSlug(slug: string): boolean {
  return /^[a-z]{2,5}$/i.test(slug);
}

/** Whether an address could name a person. IDs are made of letters, digits, and dashes. */
export function isMemberSlug(slug: string): boolean {
  return /^[\w-]{1,64}$/.test(slug);
}
