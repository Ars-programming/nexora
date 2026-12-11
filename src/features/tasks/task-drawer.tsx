"use client";

import { SearchX } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  EmptyState,
  Sheet,
  SheetBody,
  SheetContent,
  SheetTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui";
import { ActivityFeed } from "@/features/activity/activity-feed";
import { ProjectDot } from "@/features/projects/project-badges";
import { attempt } from "@/lib/attempt";
import { getTaskKey } from "@/lib/domain/task";
import { setQuery, useQuery } from "@/lib/hooks/use-query";
import { projectPath } from "@/lib/routes";
import type { Task } from "@/lib/schemas";
import {
  updateTask,
  useComments,
  useHydrated,
  useProject,
  useTaskActivity,
  useTaskByKey,
} from "@/stores";
import { Comments } from "./comments";
import { InlineText } from "./inline-text";
import { Subtasks } from "./subtasks";
import { TaskActions } from "./task-actions";
import { TaskProperties } from "./task-properties";

const close = () => setQuery({ task: null });

/** Shows the task named in the address, on top of any page. */
export function TaskDrawer() {
  const isReady = useHydrated();
  const key = useQuery("task");
  // Stays the same while the drawer slides away.
  const [shownKey, setShownKey] = useState(key);
  if (key && key !== shownKey) setShownKey(key);
  const task = useTaskByKey(shownKey);

  return (
    <Sheet open={isReady && key !== ""} onOpenChange={(open) => (open ? null : close())}>
      <SheetContent
        aria-describedby={undefined}
        className="max-sm:h-[90dvh] max-sm:max-h-none sm:max-w-xl"
        onOpenAutoFocus={(event) => {
          // The first thing is a link. Starting on the drawer itself is calmer.
          event.preventDefault();
          (event.currentTarget as HTMLElement).focus();
        }}
        onEscapeKeyDown={(event) => {
          if (document.activeElement?.hasAttribute("data-inline-edit")) event.preventDefault();
        }}
      >
        {task ? (
          <TaskDetail key={task.id} task={task} />
        ) : (
          <>
            <SheetTitle className="sr-only">Task not found</SheetTitle>
            <EmptyState
              className="m-auto"
              icon={<SearchX />}
              title="This task doesn’t exist"
              description={`Nothing here is called ${shownKey}. It may have been deleted.`}
            />
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function TaskDetail({ task }: { task: Task }) {
  const project = useProject(task.projectId);
  const comments = useComments(task.id);
  const activity = useTaskActivity(task.id);
  if (!project) return null;

  const key = getTaskKey(task, project);
  const save = (changes: Parameters<typeof updateTask>[1]) =>
    void attempt(() => updateTask(task.id, changes));

  return (
    <>
      <SheetTitle className="sr-only">
        {key}: {task.title}
      </SheetTitle>
      <div className="flex h-15 shrink-0 items-center gap-2 border-b border-border pr-14 pl-5 text-sm text-fg-muted">
        <ProjectDot color={project.color} />
        <Link href={projectPath(project)} className="truncate rounded-sm hover:underline">
          {project.name}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="shrink-0 text-meta">{key}</span>
        <TaskActions task={task} onDelete={close} className="ml-auto" />
      </div>

      <SheetBody className="pt-4">
        <InlineText
          label="Title"
          value={task.title}
          maxLength={160}
          className="text-lg font-semibold"
          onSave={(title) => save({ title })}
        />
        <TaskProperties task={task} project={project} onChange={save} />

        <h3 className="mt-6 mb-1 font-medium">Description</h3>
        <InlineText
          label="Description"
          value={task.description}
          placeholder="Add a description…"
          maxLength={5000}
          multiline
          className="text-fg-muted focus:text-fg"
          onSave={(description) => save({ description })}
        />

        <Subtasks task={task} onChange={(subtasks) => save({ subtasks })} />

        <Tabs defaultValue="comments" className="mt-8">
          <TabsList aria-label="Discussion">
            <TabsTrigger value="comments">Comments ({comments.length})</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>
          <TabsContent value="comments">
            <Comments taskId={task.id} comments={comments} />
          </TabsContent>
          <TabsContent value="activity">
            <ActivityFeed records={activity} />
          </TabsContent>
        </Tabs>
      </SheetBody>
    </>
  );
}
