import { Example, Section } from "./section";
import { Swatches } from "./swatches";

const typeScale = [
  { name: "3xl", size: 36, className: "text-3xl font-semibold" },
  { name: "2xl", size: 30, className: "text-2xl font-semibold" },
  { name: "xl", size: 24, className: "text-xl font-semibold" },
  { name: "lg", size: 20, className: "text-lg font-semibold" },
  { name: "md", size: 16, className: "text-md" },
  { name: "base", size: 14, className: "text-base" },
  { name: "sm", size: 13, className: "text-sm" },
  { name: "xs", size: 12, className: "text-xs" },
];

export function FoundationSections() {
  return (
    <>
      <Section
        id="colors"
        description="Every color is an OKLCH token with its own light and dark value. Switch the theme or accent above to see them change."
      >
        <Swatches />
      </Section>

      <Section
        id="typography"
        description="Geist Sans for reading, Geist Mono for IDs and dates. Headings tighten as they grow."
      >
        <dl className="grid gap-5">
          {typeScale.map(({ name, size, className }) => (
            <div key={name} className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
              <dt className="w-20 shrink-0 text-meta text-fg-subtle">
                {name} / {size}
              </dt>
              <dd className={className}>Ship the launch checklist</dd>
            </div>
          ))}
        </dl>
        <Example title="Mono, tabular figures">
          <p className="text-meta text-fg-muted">NEX-128 · 14 Dec 2026 · 1,204 / 1,871</p>
        </Example>
      </Section>

      <Section
        id="shape"
        description="A 4 px grid, three radii, and shadows only for things that float."
      >
        <Example title="Spacing (multiples of 4 px)">
          <ul className="flex flex-wrap items-end gap-4">
            {[4, 8, 12, 16, 24, 32, 48].map((size) => (
              <li key={size} className="grid justify-items-center gap-2">
                <span className="rounded-[2px] bg-accent" style={{ width: size, height: size }} />
                <span className="text-meta text-fg-subtle">{size}</span>
              </li>
            ))}
          </ul>
        </Example>
        <Example title="Radius">
          <ul className="grid grid-cols-3 gap-4">
            {[
              ["rounded-sm", "sm / 6"],
              ["rounded-md", "md / 10"],
              ["rounded-lg", "lg / 14"],
            ].map(([className, label]) => (
              <li
                key={label}
                className={`grid h-20 place-items-center border border-border-strong bg-surface-1 text-meta text-fg-muted ${className}`}
              >
                {label}
              </li>
            ))}
          </ul>
        </Example>
        <Example title="Shadow">
          <ul className="grid grid-cols-3 gap-4">
            {[
              ["shadow-sm", "sm"],
              ["shadow-md", "md"],
              ["shadow-lg", "lg"],
            ].map(([className, label]) => (
              <li
                key={label}
                className={`grid h-20 place-items-center rounded-md border border-border bg-surface-1 text-meta text-fg-muted ${className}`}
              >
                {label}
              </li>
            ))}
          </ul>
        </Example>
      </Section>
    </>
  );
}
