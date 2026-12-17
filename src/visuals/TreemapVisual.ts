import { transitionStyle } from "../core/animation";
import { appendGradient } from "../core/gradient";
import { DataPoint, VisualSettings } from "../core/types";
import { SvgVisual } from "./SvgVisual";

export class TreemapVisual extends SvgVisual {
  protected draw(
    svg: SVGSVGElement,
    points: DataPoint[],
    settings: VisualSettings,
    width: number,
    height: number
  ): void {
    if (!points.length) return;
    const ns = "http://www.w3.org/2000/svg";
    const sorted = [...points].sort((a, b) => b.value - a.value);
    const total = sorted.reduce((sum, point) => sum + Math.max(point.value, 0), 0) || 1;
    let offset = 0;
    sorted.forEach((point, index) => {
      const share = Math.max(point.value, 0) / total;
      const blockWidth = Math.sqrt(share) * width;
      const blockHeight = share * width / Math.max(blockWidth, 1) * height / height;
      const rect = document.createElementNS(ns, "rect");
      rect.setAttribute("x", String(offset));
      rect.setAttribute("y", "0");
      rect.setAttribute("width", String(blockWidth));
      rect.setAttribute("height", String(Math.max(blockHeight * height, 18)));
      rect.setAttribute("fill", settings.gradient.enabled
        ? appendGradient(svg, settings.gradient, index)
        : `hsl(${210 + index * 27} 55% 55%)`);
      rect.setAttribute("stroke", "#fff");
      rect.setAttribute("style", transitionStyle(settings.animation, index));
      rect.setAttribute("aria-label", `${point.category}: ${point.value}`);
      rect.setAttribute("data-index", String(points.indexOf(point)));
      svg.appendChild(rect);
      offset += blockWidth;
    });
  }
}
