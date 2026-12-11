"use client";

import { useState } from "react";
import { toast } from "sonner";
import { toApiError } from "@/lib/api";

/** Form values, the problems with them, and saving them. */
export function useForm<T extends object>(initial: T) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  function set<K extends keyof T>(field: K, value: T[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    // Changing a field answers the complaint about it.
    setErrors((current) =>
      Object.fromEntries(Object.entries(current).filter(([name]) => name !== field)),
    );
  }

  /** Returns what was saved, or null if it wasn't. */
  async function submit<R>(save: (values: T) => Promise<R>): Promise<R | null> {
    setIsSaving(true);
    try {
      return await save(values);
    } catch (cause) {
      const error = toApiError(cause);
      // "memberIds.0" is a problem with memberIds.
      const fields = Object.fromEntries(
        Object.entries(error.fields).map(([path, message]) => [path.split(".")[0], message]),
      );
      setErrors(fields);
      const isShown = Object.keys(fields).some((field) => field in values);
      if (!isShown) toast.error(error.message);
      return null;
    } finally {
      setIsSaving(false);
    }
  }

  return { values, set, errors, isSaving, submit };
}
