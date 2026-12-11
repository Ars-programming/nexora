"use client";

import { useReducedMotionConfig } from "framer-motion";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { axisProps, ChartTooltip } from "./chart-tooltip";
import { workloadColors } from "./colors";

type WorkloadChartProps = {
  data: { name: string; onTime: number; overdue: number }[];
};

/** Open tasks for each person. */
export default function WorkloadChart({ data }: WorkloadChartProps) {
  const isStill = useReducedMotionConfig();
  const height = data.length * 34 + 24;
  const shared = {
    stackId: "open",
    barSize: 12,
    // Separates the two colors with the card behind them.
    stroke: "var(--surface-1)",
    strokeWidth: 2,
    isAnimationActive: !isStill,
    animationDuration: 600,
  } as const;

  return (
    <ResponsiveContainer width="100%" height={height} initialDimension={{ width: 400, height }}>
      <BarChart
        layout="vertical"
        data={data}
        margin={{ top: 0, right: 8, bottom: 0, left: 0 }}
        accessibilityLayer={false}
      >
        <XAxis type="number" allowDecimals={false} {...axisProps} />
        <YAxis type="category" dataKey="name" width={76} interval={0} {...axisProps} />
        <Tooltip cursor={{ fill: "var(--surface-2)" }} content={<ChartTooltip />} />
        <Bar dataKey="onTime" name="On time" fill={workloadColors.onTime} radius={4} {...shared} />
        <Bar
          dataKey="overdue"
          name="Overdue"
          fill={workloadColors.overdue}
          radius={4}
          {...shared}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
