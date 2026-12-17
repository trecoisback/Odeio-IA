import powerbi from "powerbi-visuals-api";
import { DataPoint } from "./types";

export function mapCategorical(
  dataView: powerbi.DataView | undefined,
  host: powerbi.extensibility.visual.IVisualHost
): DataPoint[] {
  const categorical = dataView?.categorical;
  if (!categorical?.categories?.[0] || !categorical.values) return [];

  const categories = categorical.categories[0];
  const values = categorical.values;
  const result: DataPoint[] = [];

  values.forEach((valueGroup, seriesIndex) => {
    const sourceName = valueGroup.source?.displayName ?? `Series ${seriesIndex + 1}`;
    valueGroup.values.forEach((value, categoryIndex) => {
      const category = categories.values?.[categoryIndex];
      if (typeof value !== "number" && typeof value !== "string") return;
      const numericValue = typeof value === "number" ? value : Number(value);
      if (!Number.isFinite(numericValue)) return;
      const identity = host.createSelectionIdBuilder()
        .withCategory(categories, categoryIndex)
        .withSeries(values, valueGroup)
        .createSelectionId();
      result.push({
        category: String(category ?? `Category ${categoryIndex + 1}`),
        series: sourceName,
        value: numericValue,
        identity,
        highlightedValue: valueGroup.highlights?.[categoryIndex] as number | undefined
      });
    });
  });
  return result;
}
