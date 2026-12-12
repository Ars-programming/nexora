"use client";

import { format, parseISO } from "date-fns";
import { UserX } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  EmptyState,
  PriorityIcon,
  StatusBadge,
} from "@/components/ui";
import { ActivityFeed } from "@/features/activity/activity-feed";
import { ProjectDot, ProjectStatusBadge } from "@/features/projects/project-badges";
import { DueDate } from "@/features/tasks/due-date";
import { TaskLink } from "@/features/tasks/task-link";
import { attempt } from "@/lib/attempt";
import { useDocumentTitle } from "@/lib/hooks/use-document-title";
import { accessRoleLabels, departmentLabels } from "@/lib/domain/labels";
import { isOverdue } from "@/lib/domain/task";
import { useNow, useToday } from "@/lib/hooks/use-now";
import { projectPath } from "@/lib/routes";
import type { Member, MemberId } from "@/lib/schemas";
import {
  openDialog,
  removeMember,
  useActiveProjects,
  useActiveTasks,
  useCurrentMember,
  useMember,
  useMemberActivity,
} from "@/stores";
import { Presence } from "./presence";
import { localTime } from "./time-zones";

export function MemberPage() {
  const { memberId } = useParams<{ memberId: string }>();
  const member = useMember(memberId as MemberId);
  useDocumentTitle(member?.name);
  if (member) return <MemberDetail member={member} />;
  return (
    <>
      {/* Every address of the right shape is served, so search engines are told here. */}
      <meta name="robots" content="noindex" />
      <h1 className="sr-only">Person not found</h1>
      <EmptyState
        icon={<UserX />}
        title="Nobody here by that name"
        description="The address may have a typo."
        action={
          <Button asChild>
            <Link href="/team">See the team</Link>
          </Button>
        }
      />
    </>
  );
}

/** Enough to see what someone is up to. The rest are one click away. */
const TASK_LIMIT = 8;

function MemberDetail({ member }: { member: Member }) {
  const now = useNow();
  const today = useToday();
  const me = useCurrentMember();
  const activity = useMemberActivity(member.id, 8);
  const allTasks = useActiveTasks();
  const projects = useActiveProjects().filter(({ memberIds }) => memberIds.includes(member.id));

  const tasks = useMemo(
    () => allTasks.filter(({ assigneeId }) => assigneeId === member.id),
    [allTasks, member.id],
  );
  const open = tasks
    .filter(({ status }) => status !== "done")
    .sort((a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"));

  const hasLeft = member.deactivatedAt !== null;
  const isAdmin = me !== undefined && me.accessRole !== "member";
  const canEdit = !hasLeft && (isAdmin || member.id === me?.id);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-start gap-x-5 gap-y-4">
        <Avatar name={member.name} size="xl" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-semibold">{member.name}</h1>
            {hasLeft ? (
              <Badge>Left the team</Badge>
            ) : (
              <Badge tone={member.accessRole === "owner" ? "accent" : "neutral"}>
                {accessRoleLabels[member.accessRole]}
              </Badge>
            )}
          </div>
          <p className="mt-0.5 text-fg-muted">
            {member.title}, {departmentLabels[member.department]}
          </p>
          {member.bio ? <p className="mt-2 max-w-prose text-pretty">{member.bio}</p> : null}
        </div>
        {canEdit ? (
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => openDialog({ type: "member", id: member.id })}
            >
              Edit profile
            </Button>
            {isAdmin && member.accessRole !== "owner" && member.id !== me.id ? (
              <RemoveButton member={member} />
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="grid content-start gap-4 lg:col-span-2">
          <dl className="grid grid-cols-3 gap-4">
            <Stat label="Open" value={open.length} />
            <Stat label="Overdue" value={open.filter((task) => isOverdue(task, today)).length} />
            <Stat label="Completed" value={tasks.length - open.length} />
          </dl>
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Open tasks</CardTitle>
              {open.length > TASK_LIMIT ? (
                <Button asChild variant="link" size="sm">
                  <Link href={`/tasks?assignee=${member.id}`}>View all {open.length}</Link>
                </Button>
              ) : null}
            </CardHeader>
            <CardContent>
              {open.length > 0 ? (
                <ul className="-my-3 divide-y divide-border">
                  {open.slice(0, TASK_LIMIT).map((task) => (
                    <li key={task.id} className="flex flex-wrap items-center gap-3 py-3">
                      <PriorityIcon priority={task.priority} />
                      <TaskLink task={task} className="min-w-40 flex-1 font-medium" />
                      <StatusBadge status={task.status} />
                      <DueDate task={task} className="sm:w-24 sm:justify-end" />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-fg-muted">Nothing is assigned to {member.name}.</p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Recent activity</CardTitle>
            </CardHeader>
            <CardContent>
              <ActivityFeed records={activity} />
            </CardContent>
          </Card>
        </div>

        <div className="grid content-start gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4">
                <Detail label="Availability">
                  <Presence availability={member.availability} />
                </Detail>
                <Detail label="Email">
                  <a
                    href={`mailto:${member.email}`}
                    className="rounded-sm break-all hover:underline"
                  >
                    {member.email}
                  </a>
                </Detail>
                {member.location ? <Detail label="Location">{member.location}</Detail> : null}
                <Detail label="Local time">
                  {localTime(member.timeZone, now) ?? member.timeZone}
                </Detail>
                <Detail label="Joined">{format(parseISO(member.joinedAt), "MMMM yyyy")}</Detail>
              </dl>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Projects</CardTitle>
            </CardHeader>
            <CardContent>
              {projects.length > 0 ? (
                <ul className="grid gap-3">
                  {projects.map((project) => (
                    <li key={project.id} className="flex items-center gap-2.5">
                      <ProjectDot color={project.color} />
                      <Link
                        href={projectPath(project)}
                        className="min-w-0 flex-1 truncate rounded-sm hover:underline"
                      >
                        {project.name}
                      </Link>
                      <ProjectStatusBadge status={project.status} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-fg-muted">Not on a project.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Card className="p-(--card-padding)">
      <dt className="text-sm text-fg-muted">{label}</dt>
      <dd className="mt-1 text-xl font-semibold tabular-nums">{value}</dd>
    </Card>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-fg-subtle">{label}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}

function RemoveButton({ member }: { member: Member }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const remove = async () => {
    setIsRemoving(true);
    const isDone = await attempt(() => removeMember(member.id), {
      success: `${member.name} is no longer on the team`,
    });
    setIsRemoving(false);
    setIsOpen(false);
    if (isDone) router.push("/team");
  };

  return (
    <>
      <Button variant="secondary" onClick={() => setIsOpen(true)}>
        Remove
      </Button>
      <ConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title={`Remove ${member.name}?`}
        description="They leave every project, and their open tasks go to nobody. What they wrote and finished stays."
        action="Remove from team"
        loading={isRemoving}
        onConfirm={() => void remove()}
      />
    </>
  );
}
