import { DataPoint } from "./types";

export interface RibbonPoint {
  categoryIndex: number;
  category: string;
  series: string;
  rank: number;
  centerY: number;
  point: DataPoint;
}

export function layoutRibbon(
  points: DataPoint[],
  categories: string[],
  series: string[],
  top: number,
  height: number
): RibbonPoint[] {
  const rowHeight = height / Math.max(series.length, 1);
  const result: RibbonPoint[] = [];
  categories.forEach((category, categoryIndex) => {
    const ranked = series.map(name => ({
      name,
      point: points.find(candidate =>
        candidate.category === category && candidate.series === name
      )
    }))
      .filter((entry): entry is { name: string; point: DataPoint } => Boolean(entry.point))
      .sort((a, b) => b.point.value - a.point.value);
    ranked.forEach(({ name, point }, rank) => {
      result.push({
        categoryIndex,
        category,
        series: name,
        rank,
        centerY: top + (rank + 0.5) * rowHeight,
        point
      });
    });
  });
  return result;
}
