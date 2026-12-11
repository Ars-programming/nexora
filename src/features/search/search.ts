import { getTaskKey } from "@/lib/domain/task";
import type { Comment, Member, Project, Records, Task } from "@/lib/schemas";

export type SearchSource = {
  projects: Project[];
  tasks: Task[];
  people: Member[];
  comments: Comment[];
  projectRecords: Records<Project>;
};

export type SearchResults = Omit<SearchSource, "projectRecords"> & { total: number };

/** The words to look for. */
export function toWords(query: string): string[] {
  return query.toLowerCase().split(/\s+/).filter(Boolean);
}

/** Finds whatever has every word in it, best matches first. */
export function searchWorkspace(query: string, source: SearchSource): SearchResults {
  const words = toWords(query);
  const find = <T>(items: T[], name: (item: T) => string, rest: (item: T) => string) => {
    if (words.length === 0) return [];
    return items
      .map((item) => ({ item, name: name(item).toLowerCase(), text: rest(item).toLowerCase() }))
      .filter(({ name, text }) => words.every((word) => `${name} ${text}`.includes(word)))
      .map((match) => ({
        ...match,
        // A match in the name says more than one in the details.
        score: words.filter((word) => match.name.includes(word)).length,
      }))
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
      .map(({ item }) => item);
  };

  const keyOf = (task: Task) => {
    const project = source.projectRecords[task.projectId];
    return project ? getTaskKey(task, project) : "";
  };
  const results = {
    projects: find(
      source.projects,
      ({ name, key }) => `${name} ${key}`,
      ({ description }) => description,
    ),
    tasks: find(
      source.tasks,
      (task) => `${task.title} ${keyOf(task)}`,
      ({ description, labels }) => `${description} ${labels.join(" ")}`,
    ),
    people: find(
      source.people,
      ({ name }) => name,
      ({ title, location }) => `${title} ${location}`,
    ),
    comments: find(
      source.comments,
      ({ body }) => body,
      () => "",
    ),
  };
  return {
    ...results,
    total: Object.values(results).reduce((sum, { length }) => sum + length, 0),
  };
}

/** Cuts text up into the parts that match and the parts that don't. */
export function splitMatches(text: string, query: string): { text: string; isMatch: boolean }[] {
  const words = toWords(query);
  if (words.length === 0) return [{ text, isMatch: false }];
  const pattern = words
    // Longest first, so that "checkout" isn't cut short by "check".
    .sort((a, b) => b.length - a.length)
    .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  return text
    .split(new RegExp(`(${pattern})`, "gi"))
    .map((part, index) => ({ text: part, isMatch: index % 2 === 1 }))
    .filter((part) => part.text !== "");
}
