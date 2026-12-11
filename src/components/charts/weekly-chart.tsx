"use client";

import { useReducedMotionConfig } from "framer-motion";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { axisProps, ChartTooltip } from "./chart-tooltip";
import { weeklyColors } from "./colors";

type WeeklyChartProps = {
  data: { label: string; created: number; completed: number }[];
};

/** Tasks created and completed each week. */
export default function WeeklyChart({ data }: WeeklyChartProps) {
  const isStill = useReducedMotionConfig();
  const series = [
    { key: "created", name: "Created" },
    { key: "completed", name: "Completed" },
  ] as const;

  return (
    <ResponsiveContainer width="100%" height={240} initialDimension={{ width: 600, height: 240 }}>
      <AreaChart
        data={data}
        margin={{ top: 8, right: 8, bottom: 0, left: -20 }}
        accessibilityLayer={false}
      >
        <defs>
          {series.map(({ key }) => (
            <linearGradient key={key} id={`weekly-${key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={weeklyColors[key]} stopOpacity={0.22} />
              <stop offset="100%" stopColor={weeklyColors[key]} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid vertical={false} stroke="var(--border)" />
        <XAxis dataKey="label" interval="preserveStartEnd" tickMargin={8} {...axisProps} />
        <YAxis allowDecimals={false} {...axisProps} />
        <Tooltip
          cursor={{ stroke: "var(--border-strong)" }}
          content={<ChartTooltip heading={(label) => `Week of ${label}`} />}
        />
        {series.map(({ key, name }) => (
          <Area
            key={key}
            dataKey={key}
            name={name}
            type="monotone"
            stroke={weeklyColors[key]}
            strokeWidth={2}
            fill={`url(#weekly-${key})`}
            activeDot={{ r: 4, stroke: "var(--surface-1)", strokeWidth: 2 }}
            isAnimationActive={!isStill}
            animationDuration={600}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}
