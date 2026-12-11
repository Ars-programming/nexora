"use client";

import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui";
import { plural } from "@/lib/utils/format";
import { openDialog, useActiveTasks } from "@/stores";
import { TaskList } from "./task-list";

export function TasksPage() {
  const tasks = useActiveTasks();
  const open = tasks.filter(({ status }) => status !== "done").length;
  return (
    <>
      <PageHeader
        title="Tasks"
        description={`${plural(open, "open task")} across every project`}
        actions={
          <Button onClick={() => openDialog({ type: "task" })}>
            <Plus aria-hidden="true" />
            New task
          </Button>
        }
      />
      <TaskList tasks={tasks} />
    </>
  );
}
