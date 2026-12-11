import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import { cn } from "@/lib/utils/cn";

type ChartCardProps = {
  title: string;
  description?: string;
  /** What each color means. */
  legend?: { label: string; color: string }[];
  /** The same numbers as a table, for anyone who can't see the chart. */
  table: { head: string[]; rows: (string | number)[][] };
  className?: string;
  children: ReactNode;
};

export function ChartCard({
  title,
  description,
  legend,
  table,
  className,
  children,
}: ChartCardProps) {
  return (
    <Card className={cn("flex flex-col", className)}>
      <CardHeader className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <CardTitle>{title}</CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
        </div>
        {legend ? (
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-fg-muted">
            {legend.map(({ label, color }) => (
              <li key={label} className="flex items-center gap-2">
                <Swatch color={color} />
                {label}
              </li>
            ))}
          </ul>
        ) : null}
      </CardHeader>
      <CardContent className="flex-1">
        <div aria-hidden="true">{children}</div>
        <table className="sr-only">
          <caption>{title}</caption>
          <thead>
            <tr>
              {table.head.map((label) => (
                <th key={label} scope="col">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, index) =>
                  index === 0 ? (
                    <th key={index} scope="row">
                      {cell}
                    </th>
                  ) : (
                    <td key={index}>{cell}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}

export function Swatch({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      className="size-2.5 shrink-0 rounded-[3px]"
      style={{ backgroundColor: color }}
    />
  );
}
