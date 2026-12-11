"use client";

import { MapPin, SearchX, UserPlus } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { ClearFilters, SearchFilter, SelectFilter } from "@/components/layout/filters";
import { PageHeader } from "@/components/layout/page-header";
import { Avatar, Badge, Button, Card, EmptyState, Progress, toOptions } from "@/components/ui";
import { accessRoleLabels, departmentLabels } from "@/lib/domain/labels";
import { useNow, useToday } from "@/lib/hooks/use-now";
import { useQuery } from "@/lib/hooks/use-query";
import { memberPath } from "@/lib/routes";
import { departments } from "@/lib/schemas";
import { plural } from "@/lib/utils/format";
import { openDialog, useActiveTasks, useTeam, workloads, type Workload } from "@/stores";
import { Presence } from "./presence";
import { localTime } from "./time-zones";

export function TeamPage() {
  const today = useToday();
  const team = useTeam();
  const tasks = useActiveTasks();
  const search = useQuery("q").trim().toLowerCase();
  const department = useQuery("department");

  const load = useMemo(() => workloads(tasks, team, today), [tasks, team, today]);
  const most = Math.max(1, ...load.map(({ open }) => open));
  const shown = load
    .filter(
      ({ member }) =>
        (!department || member.department === department) &&
        `${member.name} ${member.title} ${member.location}`.toLowerCase().includes(search),
    )
    .sort((a, b) => a.member.name.localeCompare(b.member.name));

  return (
    <>
      <PageHeader
        title="Team"
        description={plural(team.length, "person", "people")}
        actions={
          <Button onClick={() => openDialog({ type: "member" })}>
            <UserPlus aria-hidden="true" />
            Add teammate
          </Button>
        }
      />
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <SearchFilter label="Search people" />
        <SelectFilter
          label="Department"
          param="department"
          all="Any department"
          options={toOptions(departments, departmentLabels)}
        />
        <ClearFilters params={["q", "department"]} />
      </div>
      {shown.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((workload) => (
            <li key={workload.member.id}>
              <MemberCard workload={workload} most={most} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<SearchX />}
          title="Nobody matches"
          description="Try a different search, or clear the filters."
        />
      )}
    </>
  );
}

function MemberCard({
  workload: { member, open, overdue },
  most,
}: {
  workload: Workload;
  most: number;
}) {
  const now = useNow();
  return (
    <Card interactive className="flex h-full flex-col p-(--card-padding)">
      <div className="flex items-start gap-3">
        <Avatar name={member.name} size="lg" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-md font-semibold">
            <Link
              href={memberPath(member)}
              data-slot="card-link"
              className="outline-none after:absolute after:inset-0 after:rounded-md"
            >
              {member.name}
            </Link>
          </h2>
          <p className="truncate text-fg-muted">{member.title}</p>
        </div>
        {member.accessRole === "member" ? null : (
          <Badge tone={member.accessRole === "owner" ? "accent" : "neutral"}>
            {accessRoleLabels[member.accessRole]}
          </Badge>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-fg-muted">
        <Presence availability={member.availability} />
        {member.location ? (
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
            <span className="truncate">{member.location}</span>
            <span className="text-fg-subtle tabular-nums">{localTime(member.timeZone, now)}</span>
          </span>
        ) : null}
      </div>
      <div className="mt-auto pt-5">
        <div className="mb-2 flex justify-between text-sm text-fg-muted tabular-nums">
          <span>{plural(open, "open task")}</span>
          {overdue > 0 ? <span className="text-danger-fg">{overdue} overdue</span> : null}
        </div>
        <Progress
          value={(open / most) * 100}
          aria-label={`${member.name}’s share of the busiest workload`}
        />
      </div>
    </Card>
  );
}
