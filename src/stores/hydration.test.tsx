import { act, render, screen, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Toaster } from "@/components/ui";
import { api, STORAGE_KEY } from "@/lib/api";
import { closeDatabase } from "@/lib/api/database";
import { BACKUP_KEY } from "@/lib/api/storage";
import { startFresh, taskId } from "@/test/workspace";
import {
  loadWorkspace,
  PREFERENCES_KEY,
  restorePreferences,
  setNotificationPreference,
  updatePreferences,
  useHydrated,
  useNotifications,
  usePreferencesStore,
  useProjects,
  useTask,
  useTasksStore,
  useUnreadCount,
  useWorkspaceStore,
} from ".";
import { WorkspaceProvider } from "./workspace-provider";
import { defaultPreferences } from "@/lib/schemas";

function Screen() {
  const isHydrated = useHydrated();
  const projects = useProjects();
  const notifications = useNotifications();
  const unread = useUnreadCount();
  const task = useTask(taskId("CHK-1"));
  const accent = usePreferencesStore((state) => state.accent);
  return (
    <p data-testid="screen">
      {isHydrated
        ? `${projects.length} projects, ${unread} of ${notifications.length} unread, ${task?.title}, ${accent}`
        : `Loading, ${accent}`}
    </p>
  );
}

const app = (
  <StrictMode>
    <WorkspaceProvider>
      <Screen />
    </WorkspaceProvider>
    <Toaster />
  </StrictMode>
);

const text = () => screen.getByTestId("screen").textContent;
const ready = () => waitFor(() => expect(useWorkspaceStore.getState().status).toBe("ready"));

beforeEach(startFresh);

describe("hydrating a page the server rendered", () => {
  let root: Root | undefined;
  const container = document.createElement("div");

  beforeEach(() => document.body.append(container));
  afterEach(() => {
    act(() => root?.unmount());
    container.remove();
    vi.restoreAllMocks();
  });

  it("matches the server, even with saved data waiting", async () => {
    await api.tasks.update(taskId("CHK-1"), { title: "Saved title" });
    localStorage.setItem(
      PREFERENCES_KEY,
      JSON.stringify({ version: 1, state: { ...defaultPreferences, accent: "rose" } }),
    );
    closeDatabase();
    const errors = vi.spyOn(console, "error");
    const onRecoverableError = vi.fn();

    const html = renderToString(app);
    expect(html).toContain("Loading, iris");
    container.innerHTML = html;
    await act(async () => {
      root = hydrateRoot(container, app, { onRecoverableError });
    });
    await ready();

    expect(text()).toBe("8 projects, 8 of 25 unread, Saved title, rose");
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(errors).not.toHaveBeenCalled();
  });

  it("touches storage only after the first render", () => {
    const read = vi.spyOn(Storage.prototype, "getItem");
    renderToString(app);
    expect(read).not.toHaveBeenCalled();
  });
});

describe("WorkspaceProvider", () => {
  it("loads the workspace", async () => {
    render(app);
    expect(text()).toBe("Loading, iris");
    await ready();
    expect(text()).toContain("8 projects");
  });

  it("says so when it had to recover, and keeps a backup", async () => {
    localStorage.setItem(STORAGE_KEY, "{broken");
    render(app);
    expect(await screen.findByText("Your saved data couldn’t be read")).toBeInTheDocument();
    expect(localStorage.getItem(BACKUP_KEY)).toBe("{broken");
    expect(text()).toContain("8 projects");
  });

  it("says so when changes can't be saved", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Full", "QuotaExceededError");
    });
    render(app);
    expect(await screen.findByText("Changes won’t be saved")).toBeInTheDocument();
    vi.restoreAllMocks();
  });

  it("picks up changes from another tab, until it goes away", async () => {
    const { unmount } = render(app);
    await ready();
    const rename = async (title: string) => {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "");
      saved.data.tasks["task-chk-1"].title = title;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      await act(async () => {
        window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
      });
    };
    await rename("Renamed elsewhere");
    await waitFor(() => expect(text()).toContain("Renamed elsewhere"));

    unmount();
    await rename("Too late");
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(useTasksStore.getState().confirmed[taskId("CHK-1")]?.title).toBe("Renamed elsewhere");
  });
});

describe("preferences", () => {
  const saved = () => JSON.parse(localStorage.getItem(PREFERENCES_KEY) ?? "null");
  const reload = async (raw: string) => {
    usePreferencesStore.setState(defaultPreferences);
    localStorage.setItem(PREFERENCES_KEY, raw);
    await usePreferencesStore.persist.rehydrate();
    return usePreferencesStore.getState();
  };

  it("are saved and come back", async () => {
    updatePreferences({ accent: "ocean", sidebarCollapsed: true });
    setNotificationPreference("due-soon", false);
    expect(saved().state).toMatchObject({ accent: "ocean", sidebarCollapsed: true });
    const state = await reload(JSON.stringify(saved()));
    expect(state.accent).toBe("ocean");
    expect(state.notifications).toMatchObject({ "due-soon": false, assigned: true });
  });

  it.each(["{broken", "null", "[]", '"text"', '{"version":1}', '{"state":null,"version":1}'])(
    "fall back to the defaults when the saved ones are %s",
    async (raw) => expect(await reload(raw)).toEqual(defaultPreferences),
  );

  it("keep what is valid from another version, and drop the rest", async () => {
    const state = { accent: "emerald", density: "huge", removed: true };
    for (const version of [0, 2]) {
      expect(await reload(JSON.stringify({ version, state }))).toEqual({
        ...defaultPreferences,
        accent: "emerald",
      });
    }
    expect(restorePreferences(undefined)).toEqual(defaultPreferences);
  });

  it("still apply when they can't be saved", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Full", "QuotaExceededError");
    });
    expect(() => updatePreferences({ density: "compact" })).not.toThrow();
    expect(usePreferencesStore.getState().density).toBe("compact");
    vi.restoreAllMocks();
  });

  it("are kept apart from the workspace", async () => {
    updatePreferences({ accent: "rose" });
    await loadWorkspace();
    expect(localStorage.getItem(STORAGE_KEY)).not.toContain("rose");
  });
});
