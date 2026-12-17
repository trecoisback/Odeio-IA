import { DataPoint } from "./types";

export interface FunnelSegment {
  point: DataPoint;
  index: number;
  width: number;
  y: number;
  height: number;
}

export interface WaterfallSegment {
  point: DataPoint;
  index: number;
  start: number;
  end: number;
  cumulative: number;
}

export function layoutFunnel(
  points: DataPoint[],
  width: number,
  height: number
): FunnelSegment[] {
  const sorted = [...points].sort((a, b) => b.value - a.value);
  const max = Math.max(...sorted.map(point => Math.max(point.value, 0)), 1);
  const rowHeight = height / Math.max(sorted.length, 1);
  return sorted.map((point, index) => ({
    point,
    index,
    width: Math.max(0, width * Math.max(point.value, 0) / max),
    y: index * rowHeight,
    height: rowHeight * 0.84
  }));
}

export function layoutWaterfall(points: DataPoint[]): WaterfallSegment[] {
  let cumulative = 0;
  return points.map((point, index) => {
    const start = cumulative;
    cumulative += point.value;
    return { point, index, start, end: cumulative, cumulative };
  });
}

export function clampGaugeValue(value: number, minimum: number, maximum: number): number {
  if (!Number.isFinite(value)) return minimum;
  if (!Number.isFinite(minimum) || !Number.isFinite(maximum) || maximum <= minimum) {
    return value;
  }
  return Math.min(maximum, Math.max(minimum, value));
}
