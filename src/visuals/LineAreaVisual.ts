import { appendGradient } from "../core/gradient";
import { buildStackedValues } from "../core/stackedData";
import { DataPoint, VisualSettings } from "../core/types";
import { SvgVisual } from "./SvgVisual";

export class LineAreaVisual extends SvgVisual {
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
    const isStacked = settings.visualType === "stackedArea" || settings.visualType === "stackedArea100";
    const isHundredPercent = settings.visualType === "stackedArea100";
    const stackedValues = buildStackedValues(points, categories, series, isHundredPercent);
    const categoryExtents = categories.map(category => {
      const values = series.map(name => stackedValues.get(category)?.get(name) ?? 0);
      return {
        positive: values.reduce((sum, value) => sum + Math.max(value, 0), 0),
        negative: values.reduce((sum, value) => sum + Math.abs(Math.min(value, 0)), 0)
      };
    });
    const max = isHundredPercent
      ? Math.max(...categoryExtents.map(extent => extent.positive), 1)
      : isStacked
        ? Math.max(...categoryExtents.map(extent => extent.positive), ...points.map(point => Math.max(point.value, 0)), 1)
        : Math.max(...points.map(point => point.value), 1);
    const min = isHundredPercent
      ? -Math.min(...categoryExtents.map(extent => extent.negative), 1)
      : isStacked
        ? Math.min(...categoryExtents.map(extent => -extent.negative), ...points.map(point => Math.min(point.value, 0)), 0)
        : Math.min(...points.map(point => point.value), 0);
    const margin = { top: 24, right: 16, bottom: 36, left: 48 };
    const plotWidth = Math.max(1, width - margin.left - margin.right);
    const plotHeight = Math.max(1, height - margin.top - margin.bottom);
    const domain = max - min || 1;

    let positiveBases = categories.map(() => 0);
    let negativeBases = categories.map(() => 0);
    series.forEach((name, seriesIndex) => {
      const values = categories.map(category => stackedValues.get(category)?.get(name) ?? 0);
      const lowerValues: number[] = values.map((value, index) => {
        const positiveBase = positiveBases[index] ?? 0;
        const negativeBase = negativeBases[index] ?? 0;
        return value >= 0
          ? (isStacked ? positiveBase : 0)
          : (isStacked ? negativeBase + value : value);
      });
      const upperValues: number[] = values.map((value, index) => {
        const positiveBase = positiveBases[index] ?? 0;
        const negativeBase = negativeBases[index] ?? 0;
        return value >= 0
          ? (isStacked ? positiveBase + value : value)
          : (isStacked ? negativeBase : 0);
      });
      const upperPath = upperValues.map((value, index) => {
        const x = margin.left + index / Math.max(categories.length - 1, 1) * plotWidth;
        const y = margin.top + (max - value) / domain * plotHeight;
        return `${index === 0 ? "M" : "L"}${x},${y}`;
      }).join(" ");
      const path = values.map((value, index) => {
        const x = margin.left + index / Math.max(categories.length - 1, 1) * plotWidth;
        const y = margin.top + (max - value) / domain * plotHeight;
        return `${index === 0 ? "M" : "L"}${x},${y}`;
      }).join(" ");

      if (settings.visualType === "area" || isStacked) {
        const lowerPath = lowerValues.map((value, index) => {
          const reverseIndex = lowerValues.length - 1 - index;
          const x = margin.left + reverseIndex / Math.max(categories.length - 1, 1) * plotWidth;
          const y = margin.top + (max - value) / domain * plotHeight;
          return `L${x},${y}`;
        }).join(" ");
        const firstX = margin.left;
        const baseline = margin.top + (max / domain) * plotHeight;
        const area = this.getNode<SVGPathElement>(svg, "path", JSON.stringify(["area", name]), seriesIndex);
        area.setAttribute("d", isStacked
          ? `${upperPath} ${lowerPath} Z`
          : `${path} L${margin.left + plotWidth},${baseline} L${firstX},${baseline} Z`);
        area.setAttribute("fill", settings.gradient.enabled
          ? appendGradient(svg, settings.gradient, seriesIndex)
          : `hsla(${210 + seriesIndex * 38},55%,55%,0.25)`);
      }

      if (!isStacked) {
        const line = this.getNode<SVGPathElement>(svg, "path", JSON.stringify(["line", name]), seriesIndex);
        line.setAttribute("d", path);
        line.setAttribute("fill", "none");
        line.setAttribute("stroke", settings.gradient.enabled
          ? appendGradient(svg, settings.gradient, seriesIndex)
          : `hsl(${210 + seriesIndex * 38} 55% 45%)`);
        line.setAttribute("stroke-width", "2");
        categories.forEach((category, categoryIndex) => {
          const pointIndex = points.findIndex(point =>
            point.series === name && point.category === category
          );
          if (pointIndex < 0) return;
          const marker = this.getNode<SVGCircleElement>(
            svg,
            "circle",
            JSON.stringify(["line-marker", name, category]),
            categoryIndex
          );
          marker.setAttribute("cx", String(
            margin.left + categoryIndex / Math.max(categories.length - 1, 1) * plotWidth
          ));
          marker.setAttribute("cy", String(
            margin.top + (max - (values[categoryIndex] ?? 0)) / domain * plotHeight
          ));
          marker.setAttribute("r", "3");
          marker.setAttribute("fill", settings.gradient.enabled
            ? appendGradient(svg, settings.gradient, seriesIndex)
            : `hsl(${210 + seriesIndex * 38} 55% 45%)`);
          marker.setAttribute("data-index", String(pointIndex));
          marker.setAttribute("aria-label", `${category}, ${name}: ${values[categoryIndex] ?? 0}`);
        });
      }
      if (isStacked) {
        positiveBases = values.map((value, index) => value >= 0
          ? (positiveBases[index] ?? 0) + value
          : positiveBases[index] ?? 0);
        negativeBases = values.map((value, index) => value < 0
          ? (negativeBases[index] ?? 0) + value
          : negativeBases[index] ?? 0);
      }
    });
  }
}
