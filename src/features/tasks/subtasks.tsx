"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { Checkbox, IconButton, Input, Progress } from "@/components/ui";
import type { Subtask, Task } from "@/lib/schemas";
import { cn } from "@/lib/utils/cn";
import { createId } from "@/lib/utils/id";

const MAX_SUBTASKS = 50;

export function Subtasks({
  task,
  onChange,
}: {
  task: Task;
  onChange: (subtasks: Subtask[]) => void;
}) {
  const [title, setTitle] = useState("");
  const { subtasks } = task;
  const done = subtasks.filter((subtask) => subtask.done).length;

  return (
    <section aria-label="Subtasks" className="mt-6">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="font-medium">Subtasks</h3>
        {subtasks.length > 0 ? (
          <span className="text-sm text-fg-muted tabular-nums">
            {done} of {subtasks.length}
          </span>
        ) : null}
      </div>
      {subtasks.length > 0 ? (
        <>
          <Progress value={(done / subtasks.length) * 100} aria-label="Subtasks done" />
          <ul className="my-2">
            {subtasks.map((subtask) => (
              <li key={subtask.id} className="group flex items-center gap-3 py-1.5">
                <Checkbox
                  aria-label={subtask.title}
                  checked={subtask.done}
                  onCheckedChange={(checked) =>
                    onChange(
                      subtasks.map((item) =>
                        item.id === subtask.id ? { ...item, done: checked === true } : item,
                      ),
                    )
                  }
                />
                <span
                  aria-hidden="true"
                  className={cn("min-w-0 flex-1", subtask.done && "text-fg-subtle line-through")}
                >
                  {subtask.title}
                </span>
                <IconButton
                  size="icon-sm"
                  aria-label={`Remove ${subtask.title}`}
                  onClick={() => onChange(subtasks.filter(({ id }) => id !== subtask.id))}
                >
                  <X aria-hidden="true" />
                </IconButton>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {subtasks.length < MAX_SUBTASKS ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!title.trim()) return;
            onChange([...subtasks, { id: createId(), title: title.trim(), done: false }]);
            setTitle("");
          }}
        >
          <Input
            aria-label="Add a subtask"
            placeholder="Add a subtask, then press Enter"
            value={title}
            maxLength={160}
            onChange={(event) => setTitle(event.target.value)}
          />
        </form>
      ) : null}
    </section>
  );
}
