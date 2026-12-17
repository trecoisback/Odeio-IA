import { transitionStyle } from "../core/animation";
import { appendGradient } from "../core/gradient";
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
    const ns = "http://www.w3.org/2000/svg";
    const categories = [...new Set(points.map(point => point.category))];
    const series = [...new Set(points.map(point => point.series))];
    const max = Math.max(...points.map(point => point.value), 1);
    const margin = { top: 24, right: 16, bottom: 36, left: 48 };
    const plotWidth = Math.max(1, width - margin.left - margin.right);
    const plotHeight = Math.max(1, height - margin.top - margin.bottom);

    series.forEach((name, seriesIndex) => {
      const values = categories.map(category =>
        points.find(point => point.category === category && point.series === name)?.value ?? 0);
      const path = values.map((value, index) => {
        const x = margin.left + index / Math.max(categories.length - 1, 1) * plotWidth;
        const y = margin.top + plotHeight - value / max * plotHeight;
        return `${index === 0 ? "M" : "L"}${x},${y}`;
      }).join(" ");

      if (settings.visualType === "area") {
        const firstX = margin.left;
        const lastX = margin.left + plotWidth;
        const baseline = margin.top + plotHeight;
        const area = document.createElementNS(ns, "path");
        area.setAttribute("d", `${path} L${lastX},${baseline} L${firstX},${baseline} Z`);
        area.setAttribute("fill", settings.gradient.enabled
          ? appendGradient(svg, settings.gradient, seriesIndex)
          : `hsla(${210 + seriesIndex * 38},55%,55%,0.25)`);
        area.setAttribute("style", transitionStyle(settings.animation, seriesIndex));
        svg.appendChild(area);
      }

      const line = document.createElementNS(ns, "path");
      line.setAttribute("d", path);
      line.setAttribute("fill", "none");
      line.setAttribute("stroke", settings.gradient.enabled
        ? appendGradient(svg, settings.gradient, seriesIndex)
        : `hsl(${210 + seriesIndex * 38} 55% 45%)`);
      line.setAttribute("stroke-width", "2");
      line.setAttribute("style", transitionStyle(settings.animation, seriesIndex));
      line.setAttribute("data-index", String(points.findIndex(point => point.series === name)));
      svg.appendChild(line);
    });
  }
}
