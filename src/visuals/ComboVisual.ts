import { appendGradient } from "../core/gradient";
import { DataPoint, VisualSettings } from "../core/types";
import { SvgVisual } from "./SvgVisual";

export class ComboVisual extends SvgVisual {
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
    const lineSeries = series.length > 1 ? series[series.length - 1] : undefined;
    const max = Math.max(...points.map(point => point.value), 1);
    const margin = { top: 28, right: 18, bottom: 36, left: 48 };
    const plotWidth = Math.max(1, width - margin.left - margin.right);
    const plotHeight = Math.max(1, height - margin.top - margin.bottom);
    const slot = plotWidth / Math.max(categories.length, 1);
    const columnSeries = lineSeries ? series.filter(name => name !== lineSeries) : series;
    const columnWidth = slot * 0.72 / Math.max(columnSeries.length, 1);

    categories.forEach((category, categoryIndex) => {
      columnSeries.forEach((seriesName, seriesIndex) => {
        const point = points.find(candidate =>
          candidate.category === category && candidate.series === seriesName
        );
        if (!point) return;
        const rect = this.getNode<SVGRectElement>(
          svg, "rect", JSON.stringify(["combo-column", category, seriesName]), categoryIndex * columnSeries.length + seriesIndex
        );
        const barHeight = Math.max(0, point.value / max * plotHeight);
        rect.setAttribute("x", String(margin.left + categoryIndex * slot + slot * 0.14 + seriesIndex * columnWidth));
        rect.setAttribute("y", String(margin.top + plotHeight - barHeight));
        rect.setAttribute("width", String(columnWidth));
        rect.setAttribute("height", String(barHeight));
        rect.setAttribute("fill", settings.gradient.enabled
          ? appendGradient(svg, settings.gradient, seriesIndex)
          : `hsl(${210 + seriesIndex * 38} 55% 55%)`);
        rect.setAttribute("data-index", String(points.indexOf(point)));
      });
    });

    if (lineSeries) {
      const linePoints = categories.map(category => ({
        category,
        point: points.find(candidate =>
          candidate.category === category && candidate.series === lineSeries
        )
      }));
      const pathData = linePoints.map(({ point }, index) => {
        const x = margin.left + index * slot + slot / 2;
        const y = margin.top + plotHeight - (point?.value ?? 0) / max * plotHeight;
        return `${index === 0 ? "M" : "L"}${x},${y}`;
      }).join(" ");
      const line = this.getNode<SVGPathElement>(svg, "path", JSON.stringify(["combo-line", lineSeries]));
      line.setAttribute("d", pathData);
      line.setAttribute("fill", "none");
      line.setAttribute("stroke", settings.gradient.enabled
        ? appendGradient(svg, settings.gradient, series.length)
        : "#C0504D");
      line.setAttribute("stroke-width", "2");
      linePoints.forEach(({ category, point }, index) => {
        if (!point) return;
        const marker = this.getNode<SVGCircleElement>(
          svg, "circle", JSON.stringify(["combo-marker", category, lineSeries]), index
        );
        marker.setAttribute("cx", String(margin.left + index * slot + slot / 2));
        marker.setAttribute("cy", String(margin.top + plotHeight - point.value / max * plotHeight));
        marker.setAttribute("r", "3");
        marker.setAttribute("fill", "#C0504D");
        marker.setAttribute("data-index", String(points.indexOf(point)));
        marker.setAttribute("aria-label", `${category}, ${lineSeries}: ${point.value}`);
      });
    }

    categories.forEach((category, index) => {
      const label = this.getNode<SVGTextElement>(
        svg, "text", JSON.stringify(["combo-label", category]), index
      );
      label.setAttribute("x", String(margin.left + index * slot + slot / 2));
      label.setAttribute("y", String(height - 10));
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("font-size", "10");
      label.setAttribute("fill", settings.title.color);
      label.textContent = category;
    });
  }
}
