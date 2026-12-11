import { z } from "zod";
import { accessRoles, availabilities, departments } from "./enums";
import { memberIdSchema, timestampSchema } from "./primitives";

/** The identity every account has. */
export const userSchema = z.object({
  id: memberIdSchema,
  name: z.string().trim().min(1, "Enter a name.").max(80),
  email: z.email("Enter a valid email address."),
  accessRole: z.enum(accessRoles),
});
export type User = z.infer<typeof userSchema>;

/** A user's place on the team. */
export const memberSchema = userSchema.extend({
  title: z.string().trim().min(1, "Enter a job title.").max(80),
  department: z.enum(departments),
  location: z.string().trim().max(80),
  timeZone: z.string().min(1),
  availability: z.enum(availabilities),
  bio: z.string().trim().max(400),
  joinedAt: timestampSchema,
  /** Set when someone leaves. Their comments and finished work stay. */
  deactivatedAt: timestampSchema.nullable(),
});
export type Member = z.infer<typeof memberSchema>;

const editable = memberSchema.pick({
  name: true,
  email: true,
  accessRole: true,
  title: true,
  department: true,
  location: true,
  timeZone: true,
  availability: true,
  bio: true,
});

export const createMemberSchema = editable
  .partial({ location: true, timeZone: true, availability: true, bio: true, accessRole: true })
  .extend({ id: memberIdSchema.optional() })
  .strict();
export type CreateMemberInput = z.input<typeof createMemberSchema>;

export const updateMemberSchema = editable.partial().strict();
export type UpdateMemberInput = z.input<typeof updateMemberSchema>;
