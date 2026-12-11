import { taskStatuses, type TaskId, type TaskStatus } from "@/lib/schemas";

/** The order of the cards in each column. */
export type Columns = Readonly<Record<TaskStatus, readonly TaskId[]>>;

export type Place = { status: TaskStatus; index: number };

export function toColumns(tasks: { id: TaskId; status: TaskStatus }[]): Columns {
  return Object.fromEntries(
    taskStatuses.map((status) => [
      status,
      tasks.filter((task) => task.status === status).map(({ id }) => id),
    ]),
  ) as Record<TaskStatus, TaskId[]>;
}

export function findPlace(columns: Columns, id: TaskId): Place | null {
  for (const status of taskStatuses) {
    const index = columns[status].indexOf(id);
    if (index !== -1) return { status, index };
  }
  return null;
}

/** Puts a card somewhere else. The index counts the column without the card in it. */
export function moveCard(columns: Columns, id: TaskId, { status, index }: Place): Columns {
  return Object.fromEntries(
    taskStatuses.map((name) => {
      const others = columns[name].filter((item) => item !== id);
      return [name, name === status ? others.toSpliced(Math.max(0, index), 0, id) : others];
    }),
  ) as Record<TaskStatus, TaskId[]>;
}

/** Where an arrow key takes a card, or null if it can't go that way. */
export function placeAfterKey(
  columns: Columns,
  id: TaskId,
  key: string,
  statuses: readonly TaskStatus[],
): Place | null {
  const place = findPlace(columns, id);
  if (!place) return null;
  const { status, index } = place;

  if (key === "ArrowUp") return index > 0 ? { status, index: index - 1 } : null;
  if (key === "ArrowDown") {
    return index < columns[status].length - 1 ? { status, index: index + 1 } : null;
  }
  const step = key === "ArrowRight" ? 1 : key === "ArrowLeft" ? -1 : 0;
  const next = step === 0 ? undefined : statuses[statuses.indexOf(status) + step];
  return next ? { status: next, index: Math.min(index, columns[next].length) } : null;
}
