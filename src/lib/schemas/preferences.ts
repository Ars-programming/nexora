import { z } from "zod";
import "./zod-config";
import { accents, type AccentName } from "@/lib/design/accents";
import {
  densities,
  networkSpeeds,
  notificationTypes,
  taskStatuses,
  type NotificationType,
} from "./enums";

const accentNames = accents.map(({ name }) => name) as [AccentName, ...AccentName[]];

export const preferencesSchema = z.object({
  accent: z.enum(accentNames),
  density: z.enum(densities),
  /** Keeps things still, whatever the device says. */
  reduceMotion: z.boolean(),
  networkSpeed: z.enum(networkSpeeds),
  /** Makes some requests fail, to show how the app copes. */
  simulateErrors: z.boolean(),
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
  reduceMotion: false,
  networkSpeed: "normal",
  simulateErrors: false,
  sidebarCollapsed: false,
  collapsedColumns: [],
  notifications: Object.fromEntries(notificationTypes.map((type) => [type, true])) as Record<
    NotificationType,
    boolean
  >,
};
