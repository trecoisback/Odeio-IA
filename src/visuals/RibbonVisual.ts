import { layoutRibbon } from "../core/ribbonLayout";
import { DataPoint, VisualSettings } from "../core/types";
import { SvgVisual } from "./SvgVisual";

export class RibbonVisual extends SvgVisual {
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
    const margin = { top: 28, right: 12, bottom: 30, left: 36 };
    const plotWidth = Math.max(1, width - margin.left - margin.right);
    const plotHeight = Math.max(1, height - margin.top - margin.bottom);
    const rowHeight = plotHeight / Math.max(series.length, 1);
    const layout = layoutRibbon(points, categories, series, margin.top, plotHeight);

    series.forEach((seriesName, seriesIndex) => {
      const positions = categories.map((category, categoryIndex) =>
        layout.find(item => item.category === category && item.series === seriesName)
      );
      const upper = positions.map((item, index) => {
        const x = margin.left + index / Math.max(categories.length - 1, 1) * plotWidth;
        const y = (item?.centerY ?? margin.top + rowHeight / 2) - rowHeight * 0.43;
        return `${index === 0 ? "M" : "L"}${x},${y}`;
      }).join(" ");
      const lower = positions.slice().reverse().map((item, reverseIndex) => {
        const index = positions.length - 1 - reverseIndex;
        const x = margin.left + index / Math.max(categories.length - 1, 1) * plotWidth;
        const y = (item?.centerY ?? margin.top + rowHeight / 2) + rowHeight * 0.43;
        return `L${x},${y}`;
      }).join(" ");
      const path = this.getNode<SVGPathElement>(svg, "path", JSON.stringify(["ribbon", seriesName]), seriesIndex);
      path.setAttribute("d", `${upper} ${lower} Z`);
      path.setAttribute("fill", `hsl(${210 + seriesIndex * 38} 55% 55%)`);
      path.setAttribute("fill-opacity", "0.82");
      path.setAttribute("stroke", "#fff");
      const firstPoint = positions.find(item => item?.point)?.point;
      if (firstPoint) path.setAttribute("data-index", String(points.indexOf(firstPoint)));
      path.setAttribute("aria-label", `${seriesName} rank ribbon`);
    });

    categories.forEach((category, index) => {
      const label = this.getNode<SVGTextElement>(svg, "text", JSON.stringify(["ribbon-category", category]), index);
      label.setAttribute("x", String(margin.left + index / Math.max(categories.length - 1, 1) * plotWidth));
      label.setAttribute("y", String(height - 8));
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("font-size", "10");
      label.setAttribute("fill", settings.title.color);
      label.textContent = category;
    });
  }
}
