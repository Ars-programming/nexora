import type { ReactNode } from "react";

export const sections = [
  { id: "colors", title: "Colors" },
  { id: "typography", title: "Typography" },
  { id: "shape", title: "Spacing and shape" },
  { id: "buttons", title: "Buttons" },
  { id: "forms", title: "Forms" },
  { id: "badges", title: "Badges" },
  { id: "avatars", title: "Avatars" },
  { id: "cards", title: "Cards" },
  { id: "tabs", title: "Tabs" },
  { id: "overlays", title: "Overlays" },
  { id: "table", title: "Table" },
  { id: "loading", title: "Loading" },
  { id: "states", title: "Empty and error" },
  { id: "toasts", title: "Toasts" },
] as const;

type SectionId = (typeof sections)[number]["id"];

export function Section({
  id,
  description,
  children,
}: {
  id: SectionId;
  description: string;
  children: ReactNode;
}) {
  const title = sections.find((section) => section.id === id)?.title;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-border py-12">
      <h2 id={`${id}-title`} className="text-xl font-semibold">
        {title}
      </h2>
      <p className="mt-1 max-w-xl text-pretty text-fg-muted">{description}</p>
      <div className="mt-8 grid gap-8">{children}</div>
    </section>
  );
}

export function Example({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid min-w-0 gap-3">
      <h3 className="text-meta text-fg-subtle">{title}</h3>
      {children}
    </div>
  );
}

export function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3">{children}</div>;
}
