import { appendGradient } from "../core/gradient";
import { transitionStyle } from "../core/animation";
import { buildStackedValues } from "../core/stackedData";
import { DataPoint, VisualSettings } from "../core/types";
import { SvgVisual } from "./SvgVisual";

export class BarAndColumnVisual extends SvgVisual {
  protected draw(
    svg: SVGSVGElement,
    points: DataPoint[],
    settings: VisualSettings,
    width: number,
    height: number
  ): void {
    if (!points.length) return;
    const categories = [...new Set(points.map(point => point.category))];
    const series = [...new Set(points.map(point => point.series))];
    const isBar = settings.visualType === "clusteredBar"
      || settings.visualType === "stackedBar"
      || settings.visualType === "stackedBar100";
    const isStacked = settings.visualType === "stackedBar"
      || settings.visualType === "stackedColumn"
      || settings.visualType === "stackedBar100"
      || settings.visualType === "stackedColumn100";
    const isHundredPercent = settings.visualType === "stackedBar100"
      || settings.visualType === "stackedColumn100";
    const stackedValues = buildStackedValues(points, categories, series, isHundredPercent);
    const categoryExtents = new Map(categories.map(category => {
      const values = [...(stackedValues.get(category)?.values() ?? [])];
      return [
        category,
        {
          positive: values.reduce((sum, value) => sum + Math.max(value, 0), 0),
          negative: values.reduce((sum, value) => sum + Math.abs(Math.min(value, 0)), 0)
        }
      ] as const;
    }));
    const maxPositive = Math.max(...[...categoryExtents.values()].map(extent => extent.positive), 0);
    const maxNegative = Math.max(...[...categoryExtents.values()].map(extent => extent.negative), 0);
    const max = isHundredPercent
      ? Math.max(maxPositive, 1)
      : Math.max(maxPositive, ...points.map(point => Math.max(point.value, 0)), 1);
    const min = isHundredPercent
      ? -Math.min(maxNegative, 1)
      : Math.min(-maxNegative, ...points.map(point => Math.min(point.value, 0)), 0);
    const margin = { top: 24, right: 16, bottom: 36, left: 48 };
    const plotWidth = Math.max(1, width - margin.left - margin.right);
    const plotHeight = Math.max(1, height - margin.top - margin.bottom);
    const domain = max - min || 1;
    const categoryCount = categories.length;
    const categorySize = (isBar ? plotHeight : plotWidth) / Math.max(categoryCount, 1);

    categories.forEach((category, categoryIndex) => {
      let positiveStack = 0;
      let negativeStack = 0;
      series.forEach((seriesName, seriesIndex) => {
        const point = points.find(candidate =>
          candidate.category === category && candidate.series === seriesName
        );
        if (!point) return;
        const value = stackedValues.get(category)?.get(seriesName) ?? point.value;
        const stacked = isStacked || isHundredPercent;
        const start = !stacked ? 0 : value >= 0 ? positiveStack : negativeStack;
        const segmentStart = value >= 0 ? start : start + value;
        const segmentEnd = value >= 0 ? start + value : start;
        const groupThickness = isBar ? categorySize : categorySize;
        const thickness = isStacked
          ? groupThickness * 0.72
          : (groupThickness * 0.72) / Math.max(series.length, 1);
        const offset = stacked ? 0 : seriesIndex * thickness;
        const key = JSON.stringify(["bar", point.category, point.series]);
        const rect = this.getNode<SVGRectElement>(
          svg,
          "rect",
          key,
          categoryIndex * series.length + seriesIndex
        );
        rect.setAttribute("x", isBar
          ? String(margin.left + (segmentStart - min) / domain * plotWidth)
          : String(margin.left + categoryIndex * categorySize + offset));
        rect.setAttribute("y", isBar
          ? String(margin.top + categoryIndex * categorySize + offset)
          : String(margin.top + (max - segmentEnd) / domain * plotHeight));
        rect.setAttribute("width", isBar
          ? String(Math.abs(value) / domain * plotWidth)
          : String(thickness));
        rect.setAttribute("height", isBar
          ? String(thickness)
          : String(Math.abs(value) / domain * plotHeight));
        rect.setAttribute("rx", "2");
        rect.setAttribute("fill", settings.gradient.enabled
          ? appendGradient(svg, settings.gradient, categoryIndex)
          : `hsl(${210 + seriesIndex * 38} 55% 55%)`);
        if (point.highlightedValue !== undefined) {
          rect.setAttribute("opacity", point.highlightedValue === 0 ? "0.35" : "1");
        }
        rect.setAttribute("role", "img");
        rect.setAttribute("aria-label", `${category}, ${point.series}: ${point.value}`);
        rect.setAttribute("data-index", String(points.indexOf(point)));
        if (stacked) {
          if (value >= 0) positiveStack += value;
          else negativeStack += value;
        }
      });
    });

    const labelColor = settings.title.color;
    categories.forEach((category, index) => {
      const text = this.getNode<SVGTextElement>(svg, "text", JSON.stringify(["category", category]), index);
      text.setAttribute("fill", labelColor);
      text.setAttribute("font-size", "10");
      if (isBar) {
        text.setAttribute("x", String(margin.left - 6));
        text.setAttribute("y", String(margin.top + index * categorySize + categorySize * 0.52));
        text.setAttribute("text-anchor", "end");
      } else {
        text.setAttribute("x", String(margin.left + index * categorySize + categorySize / 2));
        text.setAttribute("y", String(height - 10));
        text.setAttribute("text-anchor", "middle");
      }
      text.textContent = category;
    });
  }
}
