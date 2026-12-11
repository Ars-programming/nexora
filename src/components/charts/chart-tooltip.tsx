import { Swatch } from "./chart-card";

type TooltipProps = {
  active?: boolean;
  label?: string | number;
  payload?: readonly { name?: unknown; value?: unknown; color?: string; payload?: unknown }[];
  /** Writes the heading, from the label or from the first point. */
  heading?: (label: string, point: unknown) => string;
};

/** Passed to Recharts, which fills in what is being pointed at. */
export function ChartTooltip({ active, label, payload, heading }: TooltipProps) {
  if (!active || !payload?.length) return null;
  const title = heading?.(String(label ?? ""), payload[0]?.payload) ?? String(label ?? "");
  return (
    <div className="rounded-sm border border-border bg-surface-1 px-3 py-2 text-sm shadow-md">
      {title ? <p className="mb-1 font-medium">{title}</p> : null}
      <ul className="grid gap-0.5">
        {payload.map(({ name, value, color }) => (
          <li key={String(name)} className="flex items-center gap-2 text-fg-muted">
            <Swatch color={color ?? "var(--fg-subtle)"} />
            {String(name)}
            <span className="ml-auto pl-4 font-medium text-fg tabular-nums">{String(value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Shared by the axes of every chart. */
export const axisProps = {
  tickLine: false,
  axisLine: false,
  tick: { fill: "var(--fg-subtle)", fontSize: 12 },
} as const;
