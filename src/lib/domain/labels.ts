import type {
  AccessRole,
  Availability,
  Density,
  Department,
  NetworkSpeed,
  NotificationType,
  ProjectColor,
  ProjectHealth,
  ProjectStatus,
  TaskLabel,
} from "@/lib/schemas";

export const projectStatusLabels: Record<ProjectStatus, string> = {
  planning: "Planning",
  active: "Active",
  "on-hold": "On hold",
  completed: "Completed",
};

export const projectHealthLabels: Record<ProjectHealth, string> = {
  "on-track": "On track",
  "at-risk": "At risk",
  "off-track": "Off track",
};

export const projectColorLabels: Record<ProjectColor, string> = {
  "chart-1": "Iris",
  "chart-2": "Teal",
  "chart-3": "Amber",
  "chart-4": "Magenta",
  "chart-5": "Blue",
  "chart-6": "Green",
};

export const departmentLabels: Record<Department, string> = {
  product: "Product",
  design: "Design",
  engineering: "Engineering",
  data: "Data",
  marketing: "Marketing",
  "customer-success": "Customer success",
};

export const accessRoleLabels: Record<AccessRole, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
};

export const availabilityLabels: Record<Availability, string> = {
  online: "Online",
  away: "Away",
  offline: "Offline",
};

export const densityLabels: Record<Density, string> = {
  comfortable: "Comfortable",
  compact: "Compact",
};

export const networkSpeedLabels: Record<NetworkSpeed, string> = {
  instant: "Instant",
  normal: "Normal",
  slow: "Slow",
};

export const notificationTypeLabels: Record<NotificationType, string> = {
  assigned: "Assignments",
  mentioned: "Mentions",
  commented: "Comments",
  "status-changed": "Status changes",
  "due-soon": "Due date reminders",
};

/** "design" is stored; "Design" is shown. */
export function taskLabelName(label: TaskLabel): string {
  return label === "qa" ? "QA" : label[0]?.toUpperCase() + label.slice(1);
}

export function colorOf({ color }: { color: ProjectColor }): string {
  return `var(--${color})`;
}
