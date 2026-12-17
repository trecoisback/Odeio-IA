import { appendGradient } from "../core/gradient";
import { layoutTreemap } from "../core/treemapLayout";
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
    const sorted = [...points].sort((a, b) => b.value - a.value);
    const rectangles = layoutTreemap(sorted, width, height);
    rectangles.forEach(({ item: point, x, y, width: blockWidth, height: blockHeight }, index) => {
      const rect = this.getNode<SVGRectElement>(
        svg, "rect", JSON.stringify(["treemap", point.category, point.series]), index
      );
      rect.setAttribute("x", String(x));
      rect.setAttribute("y", String(y));
      rect.setAttribute("width", String(blockWidth));
      rect.setAttribute("height", String(blockHeight));
      rect.setAttribute("fill", settings.gradient.enabled
        ? appendGradient(svg, settings.gradient, index)
        : `hsl(${210 + index * 27} 55% 55%)`);
      rect.setAttribute("stroke", "#fff");
      rect.setAttribute("aria-label", `${point.category}: ${point.value}`);
      rect.setAttribute("data-index", String(points.indexOf(point)));
      const label = this.getNode<SVGTextElement>(
        svg, "text", JSON.stringify(["treemap-label", point.category, point.series]), index
      );
      label.setAttribute("x", String(x + 6));
      label.setAttribute("y", String(y + 17));
      label.setAttribute("fill", "#fff");
      label.setAttribute("font-size", "11");
      label.textContent = blockWidth > 32 && blockHeight > 20
        ? point.category.slice(0, Math.max(1, Math.floor(blockWidth / 7)))
        : "";
    });
  }
}
