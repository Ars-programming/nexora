import dynamic from "next/dynamic";
import { createElement } from "react";
import { Skeleton } from "@/components/ui";

// Recharts is large, so it loads only where there is a chart to draw.
const loading = (className: string) =>
  function ChartLoading() {
    return createElement(Skeleton, { className });
  };

export const WeeklyChart = dynamic(() => import("./weekly-chart"), {
  ssr: false,
  loading: loading("h-60"),
});
export const DonutChart = dynamic(() => import("./donut-chart"), {
  ssr: false,
  loading: loading("h-45"),
});
export const WorkloadChart = dynamic(() => import("./workload-chart"), {
  ssr: false,
  loading: loading("h-75"),
});

export { ChartCard, Swatch } from "./chart-card";
export { Sparkline } from "./sparkline";
export { statusColors, weeklyColors, workloadColors } from "./colors";
