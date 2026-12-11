"use client";

import { Avatar, Button, toast } from "@/components/ui";
import { MemberFields, useMemberForm } from "@/features/team/member-form";
import type { Member } from "@/lib/schemas";
import { useCurrentMember, useWorkspaceStore } from "@/stores";
import { Section } from "./section";

export function ProfileSettings() {
  const member = useCurrentMember();
  const generation = useWorkspaceStore((state) => state.generation);
  // Starts again when the demo data is reset or replaced.
  return member ? <ProfileForm key={generation} member={member} /> : null;
}

function ProfileForm({ member }: { member: Member }) {
  const { form, save } = useMemberForm(member);
  return (
    <Section title="Profile" description="How you appear to the rest of the team.">
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void save().then((saved) => {
            if (saved) toast.success("Profile saved");
          });
        }}
      >
        <div className="mb-6 flex items-center gap-4">
          <Avatar name={form.values.name || member.name} size="xl" />
          <p className="text-sm text-pretty text-fg-muted">
            Your initials and color come from your name.
          </p>
        </div>
        <MemberFields form={form} member={member} />
        <div className="mt-6 flex justify-end">
          <Button type="submit" loading={form.isSaving}>
            Save changes
          </Button>
        </div>
      </form>
    </Section>
  );
}
