"use client";

import { Field, Input, OptionSelect, Textarea, toOptions } from "@/components/ui";
import { accessRoleLabels, availabilityLabels, departmentLabels } from "@/lib/domain/labels";
import { useForm } from "@/lib/hooks/use-form";
import {
  accessRoles,
  availabilities,
  departments,
  type AccessRole,
  type Availability,
  type Department,
  type Member,
} from "@/lib/schemas";
import { addMember, updateMember, useCurrentMember } from "@/stores";
import { timeZones } from "./time-zones";

type MemberForm = ReturnType<typeof useMemberForm>["form"];

export function useMemberForm(member?: Member) {
  const form = useForm({
    name: member?.name ?? "",
    email: member?.email ?? "",
    title: member?.title ?? "",
    department: member?.department ?? ("engineering" as Department),
    location: member?.location ?? "",
    timeZone: member?.timeZone ?? "UTC",
    accessRole: member?.accessRole ?? ("member" as AccessRole),
    availability: member?.availability ?? ("offline" as Availability),
    bio: member?.bio ?? "",
  });
  const save = () =>
    form.submit((values) => (member ? updateMember(member.id, values) : addMember(values)));
  return { form, save };
}

export function MemberFields({ form, member }: { form: MemberForm; member?: Member }) {
  const { values, set, errors } = form;
  const me = useCurrentMember();
  const zones = timeZones.includes(values.timeZone) ? timeZones : [values.timeZone, ...timeZones];

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Name" error={errors.name}>
        <Input
          autoComplete="off"
          value={values.name}
          onChange={(event) => set("name", event.target.value)}
        />
      </Field>
      <Field label="Email" error={errors.email}>
        <Input
          type="email"
          autoComplete="off"
          value={values.email}
          onChange={(event) => set("email", event.target.value)}
        />
      </Field>
      <Field label="Job title" error={errors.title}>
        <Input value={values.title} onChange={(event) => set("title", event.target.value)} />
      </Field>
      <Field label="Department">
        <OptionSelect
          value={values.department}
          options={toOptions(departments, departmentLabels)}
          onChange={(department) => set("department", department)}
        />
      </Field>
      <Field label="Location" error={errors.location}>
        <Input value={values.location} onChange={(event) => set("location", event.target.value)} />
      </Field>
      <Field label="Time zone">
        <OptionSelect
          value={values.timeZone}
          options={zones.map((zone) => ({ value: zone, label: zone.replaceAll("_", " ") }))}
          onChange={(timeZone) => set("timeZone", timeZone)}
        />
      </Field>
      {member ? (
        <Field label="Availability">
          <OptionSelect
            value={values.availability}
            options={toOptions(availabilities, availabilityLabels)}
            onChange={(availability) => set("availability", availability)}
          />
        </Field>
      ) : null}
      {/* There is one owner, and nobody changes their own role. */}
      {member?.accessRole !== "owner" && member?.id !== me?.id ? (
        <Field label="Role" error={errors.accessRole}>
          <OptionSelect
            value={values.accessRole}
            options={toOptions(
              accessRoles.filter((role) => role !== "owner"),
              accessRoleLabels,
            )}
            onChange={(accessRole) => set("accessRole", accessRole)}
          />
        </Field>
      ) : null}
      <Field label="About" error={errors.bio} className="sm:col-span-2">
        <Textarea
          value={values.bio}
          maxLength={400}
          onChange={(event) => set("bio", event.target.value)}
        />
      </Field>
    </div>
  );
}
