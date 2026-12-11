"use client";

import { useReducedMotionConfig } from "framer-motion";
import { Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { ChartTooltip } from "./chart-tooltip";

type DonutChartProps = {
  data: { name: string; value: number; color: string }[];
  /** Shown in the middle. */
  total: number;
  label: string;
};

export default function DonutChart({ data, total, label }: DonutChartProps) {
  const isStill = useReducedMotionConfig();
  const slices = data
    .filter(({ value }) => value > 0)
    .map((slice) => ({ ...slice, fill: slice.color }));

  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={180} initialDimension={{ width: 300, height: 180 }}>
        <PieChart accessibilityLayer={false}>
          <Tooltip content={<ChartTooltip />} wrapperStyle={{ zIndex: 1 }} />
          <Pie
            data={slices}
            rootTabIndex={-1}
            dataKey="value"
            nameKey="name"
            innerRadius={62}
            outerRadius={84}
            // The gap shows the card behind, so it works in either theme.
            stroke="var(--surface-1)"
            strokeWidth={3}
            cornerRadius={4}
            startAngle={90}
            endAngle={-270}
            isAnimationActive={!isStill}
            animationDuration={600}
          />
        </PieChart>
      </ResponsiveContainer>
      <p className="pointer-events-none absolute inset-0 grid place-content-center text-center">
        <span className="text-2xl font-semibold tabular-nums">{total}</span>
        <span className="text-sm text-fg-muted">{label}</span>
      </p>
    </div>
  );
}
