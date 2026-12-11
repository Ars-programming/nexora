import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { getStorage } from "@/lib/api/storage";
import {
  defaultPreferences,
  preferencesSchema,
  type NotificationType,
  type Preferences,
} from "@/lib/schemas";
import { definedOnly } from "@/lib/domain/defined-only";

export const PREFERENCES_KEY = "nexora:preferences";

/** Keeps each saved setting that is still valid, and the default for any that is not. */
export function restorePreferences(saved: unknown): Preferences {
  if (typeof saved !== "object" || saved === null) return defaultPreferences;
  const restored = { ...defaultPreferences };
  for (const [key, field] of Object.entries(preferencesSchema.shape)) {
    const result = field.safeParse((saved as Record<string, unknown>)[key]);
    if (result.success) Object.assign(restored, { [key]: result.data });
  }
  return restored;
}

/** Storage that never throws, since being unable to save a setting shouldn't break the page. */
const safeStorage = createJSONStorage<Preferences>(() => ({
  getItem: (name) => {
    try {
      const raw = getStorage()?.getItem(name) ?? null;
      if (raw !== null) JSON.parse(raw);
      return raw;
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      getStorage()?.setItem(name, value);
    } catch {
      // Full or blocked. The setting still applies until the page closes.
    }
  },
  removeItem: (name) => getStorage()?.removeItem(name),
}));

/** Starts with the defaults. Saved settings arrive after the first render, in WorkspaceProvider. */
export const usePreferencesStore = create<Preferences>()(
  persist(() => defaultPreferences, {
    name: PREFERENCES_KEY,
    version: 1,
    storage: safeStorage,
    skipHydration: true,
    // Every version is restored field by field, so upgrades need no special steps.
    migrate: (saved) => restorePreferences(saved),
    merge: (saved) => restorePreferences(saved),
  }),
);

export function updatePreferences(changes: Partial<Omit<Preferences, "notifications">>): void {
  usePreferencesStore.setState(definedOnly(changes));
}

export function setNotificationPreference(type: NotificationType, isOn: boolean): void {
  usePreferencesStore.setState(({ notifications }) => ({
    notifications: { ...notifications, [type]: isOn },
  }));
}

export function resetPreferences(): void {
  usePreferencesStore.setState(defaultPreferences);
}
