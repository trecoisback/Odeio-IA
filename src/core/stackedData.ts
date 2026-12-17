import { DataPoint } from "./types";

export type StackedValues = Map<string, Map<string, number>>;

export function buildStackedValues(
  points: DataPoint[],
  categories: string[],
  series: string[],
  asPercent: boolean
): StackedValues {
  const pointLookup = new Map<string, number>();
  for (const point of points) {
    pointLookup.set(JSON.stringify([point.category, point.series]), point.value);
  }

  const values = new Map<string, Map<string, number>>();
  for (const category of categories) {
    const categoryValues = new Map<string, number>();
    const rawValues = series.map(name =>
      pointLookup.get(JSON.stringify([category, name])) ?? 0
    );
    const positiveTotal = rawValues.reduce((sum, value) => sum + Math.max(value, 0), 0);
    const negativeTotal = rawValues.reduce((sum, value) => sum + Math.abs(Math.min(value, 0)), 0);

    series.forEach((name, index) => {
      const rawValue = rawValues[index] ?? 0;
      const total = rawValue >= 0 ? positiveTotal : negativeTotal;
      categoryValues.set(
        name,
        asPercent && total > 0 ? rawValue / total : rawValue
      );
    });
    values.set(category, categoryValues);
  }
  return values;
}
