"use client";

import { useId } from "react";
import {
  Button,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  toast,
} from "@/components/ui";
import type { Member } from "@/lib/schemas";
import { closeDialog, useMemberRecords, useUiStore } from "@/stores";
import { MemberFields, useMemberForm } from "./member-form";

export function MemberDialog() {
  const dialog = useUiStore((state) => (state.dialog?.type === "member" ? state.dialog : null));
  const members = useMemberRecords();
  const member = dialog?.id ? members[dialog.id] : undefined;

  return (
    <Dialog open={dialog !== null} onOpenChange={(open) => (open ? null : closeDialog())}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>{member ? "Edit profile" : "Add teammate"}</DialogTitle>
          <DialogDescription>
            {member
              ? "Everyone on the team can see this."
              : "They join the demo workspace at once. No email is sent."}
          </DialogDescription>
        </DialogHeader>
        <MemberForm key={member?.id ?? "new"} member={member} />
      </DialogContent>
    </Dialog>
  );
}

function MemberForm({ member }: { member?: Member }) {
  const formId = useId();
  const { form, save } = useMemberForm(member);

  return (
    <>
      <DialogBody>
        <form
          id={formId}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void save().then((saved) => {
              if (!saved) return;
              closeDialog();
              toast.success(member ? "Profile saved" : `${saved.name} joined the team`);
            });
          }}
        >
          <MemberFields form={form} member={member} />
        </form>
      </DialogBody>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="secondary">Cancel</Button>
        </DialogClose>
        <Button type="submit" form={formId} loading={form.isSaving}>
          {member ? "Save changes" : "Add teammate"}
        </Button>
      </DialogFooter>
    </>
  );
}
