import { transitionStyle } from "../core/animation";
import { appendGradient } from "../core/gradient";
import { DataPoint, VisualSettings } from "../core/types";
import { SvgVisual } from "./SvgVisual";

export class CircleVisual extends SvgVisual {
  protected draw(
    svg: SVGSVGElement,
    points: DataPoint[],
    settings: VisualSettings,
    width: number,
    height: number
  ): void {
    if (!points.length) return;
    const ns = "http://www.w3.org/2000/svg";
    if (settings.visualType === "scatter") {
      const max = Math.max(...points.map(point => point.value), 1);
      points.forEach((point, index) => {
        const circle = document.createElementNS(ns, "circle");
        circle.setAttribute("cx", String(48 + (index / Math.max(points.length - 1, 1)) * (width - 64)));
        circle.setAttribute("cy", String(height - 36 - point.value / max * (height - 60)));
        circle.setAttribute("r", "7");
        circle.setAttribute("fill", settings.gradient.enabled
          ? appendGradient(svg, settings.gradient, index)
          : `hsl(${210 + index * 22} 55% 55%)`);
        circle.setAttribute("style", transitionStyle(settings.animation, index));
        circle.setAttribute("aria-label", `${point.category}: ${point.value}`);
        circle.setAttribute("data-index", String(index));
        svg.appendChild(circle);
      });
      return;
    }

    const total = points.reduce((sum, point) => sum + point.value, 0) || 1;
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) * 0.38;
    let start = -Math.PI / 2;
    points.forEach((point, index) => {
      const angle = point.value / total * Math.PI * 2;
      const end = start + angle;
      const x1 = cx + radius * Math.cos(start);
      const y1 = cy + radius * Math.sin(start);
      const x2 = cx + radius * Math.cos(end);
      const y2 = cy + radius * Math.sin(end);
      const large = angle > Math.PI ? 1 : 0;
      const hole = settings.visualType === "donut" ? radius * 0.55 : 0;
      const path = document.createElementNS(ns, "path");
      if (hole) {
        const x3 = cx + hole * Math.cos(end);
        const y3 = cy + hole * Math.sin(end);
        const x4 = cx + hole * Math.cos(start);
        const y4 = cy + hole * Math.sin(start);
        path.setAttribute("d", `M${x1},${y1} A${radius},${radius} 0 ${large} 1 ${x2},${y2} L${x3},${y3} A${hole},${hole} 0 ${large} 0 ${x4},${y4} Z`);
      } else {
        path.setAttribute("d", `M${cx},${cy} L${x1},${y1} A${radius},${radius} 0 ${large} 1 ${x2},${y2} Z`);
      }
      path.setAttribute("fill", settings.gradient.enabled
        ? appendGradient(svg, settings.gradient, index)
        : `hsl(${210 + index * 35} 55% 55%)`);
      path.setAttribute("style", transitionStyle(settings.animation, index));
      path.setAttribute("aria-label", `${point.category}: ${point.value}`);
      path.setAttribute("data-index", String(index));
      svg.appendChild(path);
      start = end;
    });
  }
}
