import { describe, expect, it } from "vitest";
import { createSeed } from "@/data/seed";
import { memberId, projectId, taskId } from "@/test/workspace";
import { commentsOnTask, recentActivity, sortedNotifications, unreadCount } from "./feed";
import {
  boardColumns,
  openTaskCounts,
  overdueTasks,
  projectProgress,
  tasksAssignedTo,
  tasksInProject,
} from "./tasks";
import { activeMembers, sortedProjects } from "./team";

const seed = createSeed(new Date("2026-12-11T12:00:00Z"));

describe("tasks", () => {
  it("groups a project's tasks into ordered columns", () => {
    const columns = boardColumns(seed.tasks, projectId("CHK"));
    expect(Object.entries(columns).map(([status, tasks]) => [status, tasks.length])).toEqual([
      ["backlog", 2],
      ["todo", 4],
      ["in-progress", 3],
      ["in-review", 3],
      ["done", 10],
    ]);
    expect(columns["in-progress"].map(({ number }) => number)).toEqual([14, 15, 16]);
    expect(tasksInProject(seed.tasks, projectId("CHK"))).toHaveLength(22);
  });

  it("works out progress", () => {
    expect(projectProgress(seed.tasks, projectId("CHK"))).toEqual({
      done: 10,
      total: 22,
      percent: 45,
    });
    expect(projectProgress(seed.tasks, projectId("WEB")).percent).toBe(100);
    expect(projectProgress({}, projectId("CHK")).percent).toBe(0);
  });

  it("lists someone's open tasks, soonest first", () => {
    const tasks = tasksAssignedTo(seed.tasks, memberId("mateus"));
    expect(tasks.every((task) => task.status !== "done")).toBe(true);
    const dates = tasks.map((task) => task.dueDate ?? "9999");
    expect(dates).toEqual([...dates].sort());
    expect(openTaskCounts(seed.tasks).get(memberId("mateus"))).toBe(tasks.length);
  });

  it("finds overdue tasks, worst first", () => {
    expect(overdueTasks(seed.tasks, "2026-12-11").map(({ id }) => id)[0]).toBe(taskId("BIL-10"));
    expect(overdueTasks(seed.tasks, "2020-01-01")).toEqual([]);
  });
});

describe("everything else", () => {
  it("sorts comments oldest first and the rest newest first", () => {
    const comments = commentsOnTask(seed.comments, taskId("CHK-14")).map((c) => c.createdAt);
    expect(comments).toHaveLength(3);
    expect(comments).toEqual([...comments].sort());
    const times = sortedNotifications(seed.notifications).map((n) => n.createdAt);
    expect(times).toEqual([...times].sort().reverse());
  });

  it("counts unread notifications and limits activity", () => {
    expect(unreadCount(seed.notifications)).toBe(8);
    expect(recentActivity(seed.activity, { limit: 3 })).toHaveLength(3);
    const some = recentActivity(seed.activity, { projectId: projectId("BIL") });
    expect(some.every((record) => record.projectId === projectId("BIL"))).toBe(true);
  });

  it("leaves out people who have left", () => {
    const [someone] = Object.values(seed.members);
    if (!someone) throw new Error("No members");
    const members = {
      ...seed.members,
      [someone.id]: { ...someone, deactivatedAt: "2026-01-01T00:00:00Z" },
    };
    expect(activeMembers(members)).toHaveLength(13);
  });

  it("sorts projects by name", () => {
    expect(sortedProjects(seed.projects)[0]?.name).toBe("Analytics workspace");
  });
});
