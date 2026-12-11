import type { ReactNode } from "react";
import { LogoMark } from "./logo-mark";

/** A whole page with one thing to say, such as a 404. */
export function MessagePage({
  code,
  title,
  description,
  actions,
}: {
  code?: string;
  title: string;
  description: string;
  actions: ReactNode;
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center glow gutter py-16 text-center">
      <LogoMark className="size-12" />
      {code ? <p className="mt-8 text-meta text-fg-subtle">{code}</p> : null}
      <h1 className="mt-3 text-2xl font-semibold text-balance">{title}</h1>
      <p className="mt-3 max-w-md text-md text-pretty text-fg-muted">{description}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">{actions}</div>
    </main>
  );
}
