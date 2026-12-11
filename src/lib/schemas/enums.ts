export const taskStatuses = ["backlog", "todo", "in-progress", "in-review", "done"] as const;
export type TaskStatus = (typeof taskStatuses)[number];

/** Most pressing first. */
export const taskPriorities = ["urgent", "high", "medium", "low"] as const;
export type TaskPriority = (typeof taskPriorities)[number];

export const taskLabels = [
  "accessibility",
  "backend",
  "bug",
  "content",
  "data",
  "design",
  "docs",
  "frontend",
  "infra",
  "marketing",
  "mobile",
  "performance",
  "qa",
  "research",
  "security",
] as const;
export type TaskLabel = (typeof taskLabels)[number];

export const projectStatuses = ["planning", "active", "on-hold", "completed"] as const;
export type ProjectStatus = (typeof projectStatuses)[number];

export const projectHealths = ["on-track", "at-risk", "off-track"] as const;
export type ProjectHealth = (typeof projectHealths)[number];

/** Names of chart color tokens in globals.css. */
export const projectColors = [
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
  "chart-6",
] as const;
export type ProjectColor = (typeof projectColors)[number];

export const departments = [
  "product",
  "design",
  "engineering",
  "data",
  "marketing",
  "customer-success",
] as const;
export type Department = (typeof departments)[number];

export const accessRoles = ["owner", "admin", "member"] as const;
export type AccessRole = (typeof accessRoles)[number];

export const availabilities = ["online", "away", "offline"] as const;
export type Availability = (typeof availabilities)[number];

export const notificationTypes = [
  "assigned",
  "mentioned",
  "commented",
  "status-changed",
  "due-soon",
] as const;
export type NotificationType = (typeof notificationTypes)[number];

/** How long the pretend network takes. */
export const networkSpeeds = ["instant", "normal", "slow"] as const;
export type NetworkSpeed = (typeof networkSpeeds)[number];

export const densities = ["comfortable", "compact"] as const;
export type Density = (typeof densities)[number];
