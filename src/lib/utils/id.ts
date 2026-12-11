export function createId<T extends string = string>(): T {
  return crypto.randomUUID() as string as T;
}
