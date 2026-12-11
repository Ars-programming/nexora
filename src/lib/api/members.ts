import { z } from "zod";
import {
  createMemberSchema,
  memberSchema,
  updateMemberSchema,
  type CreateMemberInput,
  type Member,
  type MemberId,
  type UpdateMemberInput,
} from "@/lib/schemas";
import { definedOnly } from "@/lib/domain/defined-only";
import { nowTimestamp } from "@/lib/utils/dates";
import { createId } from "@/lib/utils/id";
import { getRecord, type Transaction } from "./database";
import { ApiError, invalidField, validate } from "./errors";
import { mutate, query, type Mutation, type RequestOptions } from "./request";

/** Includes people who have left, since their names are still on past work. */
export function list(options?: RequestOptions): Promise<Member[]> {
  return query(
    "members.list",
    z.array(memberSchema),
    (db) => Object.values(db.members).sort((a, b) => a.name.localeCompare(b.name)),
    options,
  );
}

export function get(id: MemberId, options?: RequestOptions): Promise<Member> {
  return query("members.get", memberSchema, (db) => getRecord(db.members, id), options);
}

/** Adds someone to the team. */
export function create(
  input: CreateMemberInput,
  options?: RequestOptions,
): Promise<Mutation<Member>> {
  return mutate(
    "members.create",
    (tx) => {
      requireAdmin(tx);
      const details = validate(createMemberSchema, input);
      if (details.id && tx.has("members", details.id)) throw new ApiError("conflict");
      checkEmail(tx, details.email);
      return tx.put("members", {
        accessRole: "member",
        location: "",
        timeZone: "UTC",
        availability: "offline",
        bio: "",
        ...definedOnly(details),
        id: details.id ?? createId<MemberId>(),
        joinedAt: nowTimestamp(),
        deactivatedAt: null,
      } as Member);
    },
    options,
  );
}

export function update(
  id: MemberId,
  input: UpdateMemberInput,
  options?: RequestOptions,
): Promise<Mutation<Member>> {
  return mutate(
    "members.update",
    (tx) => {
      const member = tx.get("members", id);
      if (id !== tx.currentUserId) requireAdmin(tx);
      const patch = validate(updateMemberSchema, input);
      if (patch.email) checkEmail(tx, patch.email, id);
      if (member.accessRole === "owner" && patch.accessRole && patch.accessRole !== "owner") {
        throw invalidField("accessRole", "The workspace needs an owner.");
      }
      return tx.put("members", { ...member, ...definedOnly(patch) } as Member);
    },
    options,
  );
}

/** Takes someone off the team. Their open tasks become unassigned; finished work keeps its name. */
export function remove(id: MemberId, options?: RequestOptions): Promise<Mutation<Member>> {
  return mutate(
    "members.remove",
    (tx) => {
      requireAdmin(tx);
      const member = tx.get("members", id);
      if (member.accessRole === "owner") {
        throw new ApiError("forbidden", { message: "The workspace owner can’t be removed." });
      }
      const led = tx.all("projects").find(({ leadId }) => leadId === id);
      if (led) {
        throw new ApiError("conflict", {
          message: `${member.name} leads ${led.name}. Choose a new lead first.`,
        });
      }

      const now = nowTimestamp();
      for (const project of tx.all("projects")) {
        if (!project.memberIds.includes(id)) continue;
        tx.put("projects", {
          ...project,
          memberIds: project.memberIds.filter((memberId) => memberId !== id),
          version: project.version + 1,
          updatedAt: now,
        });
      }
      for (const task of tx.all("tasks")) {
        if (task.assigneeId !== id || task.status === "done") continue;
        tx.put("tasks", { ...task, assigneeId: null, version: task.version + 1, updatedAt: now });
      }
      return tx.put("members", {
        ...member,
        availability: "offline",
        deactivatedAt: member.deactivatedAt ?? now,
      });
    },
    options,
  );
}

function requireAdmin(tx: Transaction): void {
  if (tx.get("members", tx.currentUserId).accessRole === "member") throw new ApiError("forbidden");
}

function checkEmail(tx: Transaction, email: string, ownId?: MemberId): void {
  const taken = tx
    .all("members")
    .some((member) => member.id !== ownId && member.email.toLowerCase() === email.toLowerCase());
  if (taken) throw invalidField("email", "Someone on the team already uses this email.");
}
