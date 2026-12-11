import { z } from "zod";
import { accents, type AccentName } from "@/lib/design/accents";
import { densities, notificationTypes, taskStatuses, type NotificationType } from "./enums";

const accentNames = accents.map(({ name }) => name) as [AccentName, ...AccentName[]];

export const preferencesSchema = z.object({
  accent: z.enum(accentNames),
  density: z.enum(densities),
  sidebarCollapsed: z.boolean(),
  /** Board columns folded out of the way. */
  collapsedColumns: z.array(z.enum(taskStatuses)),
  /** Which notifications to receive. */
  notifications: z.record(z.enum(notificationTypes), z.boolean()),
});
export type Preferences = z.infer<typeof preferencesSchema>;

export const defaultPreferences: Preferences = {
  accent: "iris",
  density: "comfortable",
  sidebarCollapsed: false,
  collapsedColumns: [],
  notifications: Object.fromEntries(notificationTypes.map((type) => [type, true])) as Record<
    NotificationType,
    boolean
  >,
};
