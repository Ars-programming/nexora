import { api, validate } from "@/lib/api";
import { definedOnly } from "@/lib/domain/defined-only";
import {
  updateMemberSchema,
  type CreateMemberInput,
  type Member,
  type MemberId,
  type UpdateMemberInput,
} from "@/lib/schemas";
import { editRecord } from "../lib/collection";
import { runMutation } from "../lib/mutation";
import { requireRecord } from "../lib/read";

/** Waits for the API: an invitation shouldn't look sent until it is. */
export async function addMember(input: CreateMemberInput): Promise<Member> {
  return runMutation({ key: "team", request: () => api.members.create(input) });
}

export async function updateMember(id: MemberId, input: UpdateMemberInput): Promise<Member> {
  requireRecord("members", id);
  const patch = validate(updateMemberSchema, input);
  return runMutation({
    key: "team",
    optimistic: [
      {
        collection: "members",
        apply: editRecord(id, (member) => ({ ...member, ...definedOnly(patch) }) as Member),
      },
    ],
    request: () => api.members.update(id, patch),
  });
}

/** Waits for the API, which refuses to remove anyone who leads a project. */
export async function removeMember(id: MemberId): Promise<Member> {
  return runMutation({ key: "team", request: () => api.members.remove(id) });
}
