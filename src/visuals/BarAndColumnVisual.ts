import { appendGradient } from "../core/gradient";
import { transitionStyle } from "../core/animation";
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
    const ns = "http://www.w3.org/2000/svg";
    const categories = [...new Set(points.map(point => point.category))];
    const series = [...new Set(points.map(point => point.series))];
    const isBar = settings.visualType === "clusteredBar" || settings.visualType === "stackedBar";
    const isStacked = settings.visualType === "stackedBar" || settings.visualType === "stackedColumn";
    const max = isStacked
      ? Math.max(...categories.map(category =>
          series.reduce((sum, name) => sum + (points.find(p => p.category === category && p.series === name)?.value ?? 0), 0)))
      : Math.max(...points.map(point => point.value), 1);
    const margin = { top: 24, right: 16, bottom: 36, left: 48 };
    const plotWidth = Math.max(1, width - margin.left - margin.right);
    const plotHeight = Math.max(1, height - margin.top - margin.bottom);
    const categoryCount = categories.length;
    const categorySize = (isBar ? plotHeight : plotWidth) / Math.max(categoryCount, 1);

    categories.forEach((category, categoryIndex) => {
      const bars = points.filter(point => point.category === category);
      let stack = 0;
      bars.forEach((point, seriesIndex) => {
        const groupThickness = isBar ? categorySize : categorySize;
        const thickness = isStacked
          ? groupThickness * 0.72
          : (groupThickness * 0.72) / Math.max(series.length, 1);
        const offset = isStacked ? 0 : seriesIndex * thickness;
        let rect: SVGRectElement;
        rect = document.createElementNS(ns, "rect");
        rect.setAttribute("x", isBar
          ? String(margin.left + stack / max * plotWidth)
          : String(margin.left + categoryIndex * categorySize + offset));
        rect.setAttribute("y", isBar
          ? String(margin.top + categoryIndex * categorySize + offset)
          : String(margin.top + plotHeight - (stack + point.value) / max * plotHeight));
        rect.setAttribute("width", isBar
          ? String(point.value / max * plotWidth)
          : String(thickness));
        rect.setAttribute("height", isBar
          ? String(thickness)
          : String(point.value / max * plotHeight));
        rect.setAttribute("rx", "2");
        rect.setAttribute("fill", settings.gradient.enabled
          ? appendGradient(svg, settings.gradient, categoryIndex)
          : `hsl(${210 + seriesIndex * 38} 55% 55%)`);
        rect.setAttribute("style", transitionStyle(settings.animation, categoryIndex * series.length + seriesIndex));
        if (point.highlightedValue !== undefined) {
          rect.setAttribute("opacity", point.highlightedValue === 0 ? "0.35" : "1");
        }
        rect.setAttribute("role", "img");
        rect.setAttribute("aria-label", `${category}, ${point.series}: ${point.value}`);
        rect.setAttribute("data-index", String(points.indexOf(point)));
        svg.appendChild(rect);
        stack += point.value;
        if (!isStacked) stack = 0;
      });
    });

    const labelColor = settings.title.color;
    categories.forEach((category, index) => {
      const text = document.createElementNS(ns, "text");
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
      svg.appendChild(text);
    });
  }
}
