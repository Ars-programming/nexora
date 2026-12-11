"use client";

import { Inbox, Plus } from "lucide-react";
import {
  Button,
  EmptyState,
  ErrorState,
  SkeletonCard,
  SkeletonRegion,
  SkeletonRows,
  Spinner,
  toast,
} from "@/components/ui";
import { Example, Row, Section } from "./section";

export function FeedbackSections() {
  return (
    <>
      <Section
        id="loading"
        description="Skeletons match the shape of what is coming. The shimmer stops for people who prefer less motion."
      >
        <SkeletonRegion label="Loading sample content" className="grid gap-4 sm:grid-cols-2">
          <SkeletonCard />
          <SkeletonRows rows={3} />
        </SkeletonRegion>
        <Example title="Spinner">
          <Spinner className="size-5 text-accent-fg" />
        </Example>
      </Section>

      <Section
        id="states"
        description="An empty view says what to do next. A failed one offers a way back."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <EmptyState
            icon={<Inbox />}
            title="No tasks yet"
            description="Create the first one and it will show up here."
            action={
              <Button onClick={() => toast.success("Task created")}>
                <Plus aria-hidden="true" />
                New task
              </Button>
            }
          />
          <ErrorState
            title="Couldn’t load tasks"
            description="Check your connection, then try again."
            onRetry={() => toast.success("Tasks loaded")}
          />
        </div>
      </Section>

      <Section
        id="toasts"
        description="Short confirmations in the corner. Anything destructive comes with an undo."
      >
        <Row>
          <Button variant="secondary" onClick={() => toast.success("Project saved")}>
            Show success
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              toast.error("Couldn’t save the project", { description: "Try again in a moment." })
            }
          >
            Show error
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              toast("Task deleted", {
                action: { label: "Undo", onClick: () => toast.success("Task restored") },
              })
            }
          >
            Show undo
          </Button>
        </Row>
      </Section>
    </>
  );
}
