import { z } from "zod";

export type ApiErrorCode =
  /** The request never arrived. Trying again may work. */
  | "network"
  /** The server failed. Trying again may work. */
  | "server"
  /** The input was rejected. See `fields`. */
  | "validation"
  | "not-found"
  /** The record changed since it was read, or the change breaks a rule. */
  | "conflict"
  | "forbidden"
  /** The caller cancelled the request. */
  | "aborted";

const messages: Record<ApiErrorCode, string> = {
  network: "Couldn’t reach the server. Check your connection and try again.",
  server: "Something went wrong on our side. Try again in a moment.",
  validation: "Some details need another look.",
  "not-found": "This no longer exists.",
  conflict: "This changed while you were working. Review it and try again.",
  forbidden: "You don’t have permission to do that.",
  aborted: "The request was cancelled.",
};

export class ApiError extends Error {
  override readonly name = "ApiError";
  readonly code: ApiErrorCode;
  /** The first problem with each input field, by its path, such as "dueDate". */
  readonly fields: Readonly<Record<string, string>>;

  constructor(
    code: ApiErrorCode,
    options: { message?: string; fields?: Record<string, string>; cause?: unknown } = {},
  ) {
    super(options.message ?? messages[code], { cause: options.cause });
    this.code = code;
    this.fields = options.fields ?? {};
  }

  /** Whether the same request might work if sent again. */
  get retryable(): boolean {
    return this.code === "network" || this.code === "server";
  }
}

export function toApiError(error: unknown): ApiError {
  return error instanceof ApiError ? error : new ApiError("server", { cause: error });
}

export function invalidField(field: string, message: string): ApiError {
  return new ApiError("validation", { message, fields: { [field]: message } });
}

/** Parses input, turning a Zod failure into a validation error with field messages. */
export function validate<S extends z.ZodType>(schema: S, input: unknown): z.output<S> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;

  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const path = issue.path.join(".") || "form";
    fields[path] ??= issue.message;
  }
  throw new ApiError("validation", { fields, cause: result.error });
}
