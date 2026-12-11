import type { Member, Project, Records } from "@/lib/schemas";

/** Everyone still on the team, by name. */
export function activeMembers(members: Records<Member>): Member[] {
  return Object.values(members)
    .filter(({ deactivatedAt }) => deactivatedAt === null)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function sortedProjects(projects: Records<Project>): Project[] {
  return Object.values(projects).sort((a, b) => a.name.localeCompare(b.name));
}
