import { appendGradient } from "../core/gradient";
import { clampGaugeValue, layoutFunnel, layoutWaterfall } from "../core/otherLayouts";
import { DataPoint, VisualSettings } from "../core/types";
import { SvgVisual } from "./SvgVisual";

export class SummaryVisual extends SvgVisual {
  protected draw(
    svg: SVGSVGElement,
    points: DataPoint[],
    settings: VisualSettings,
    width: number,
    height: number
  ): void {
    if (!points.length) return;
    switch (settings.visualType) {
      case "funnel":
        this.drawFunnel(svg, points, settings, width, height);
        break;
      case "waterfall":
        this.drawWaterfall(svg, points, settings, width, height);
        break;
      case "gauge":
        this.drawGauge(svg, points[0]?.value ?? 0, settings, width, height);
        break;
      case "card":
        if (points[0]) this.drawCard(svg, points[0], settings, width, height);
        break;
      case "multiCard":
      case "kpi":
        this.drawMultiCard(svg, points, settings, width, height);
        break;
      default:
        this.drawFunnel(svg, points, settings, width, height);
    }
  }

  private drawFunnel(
    svg: SVGSVGElement,
    points: DataPoint[],
    settings: VisualSettings,
    width: number,
    height: number
  ): void {
    const segments = layoutFunnel(points, width * 0.82, height);
    segments.forEach(({ point, index, width: segmentWidth, y, height: segmentHeight }) => {
      const x = (width - segmentWidth) / 2;
      const rect = this.getNode<SVGRectElement>(
        svg, "rect", JSON.stringify(["funnel", point.category, point.series]), index
      );
      rect.setAttribute("x", String(x));
      rect.setAttribute("y", String(y));
      rect.setAttribute("width", String(segmentWidth));
      rect.setAttribute("height", String(segmentHeight));
      rect.setAttribute("rx", "3");
      rect.setAttribute("fill", settings.gradient.enabled
        ? appendGradient(svg, settings.gradient, index)
        : `hsl(${210 + index * 34} 55% 52%)`);
      rect.setAttribute("data-index", String(points.indexOf(point)));
      rect.setAttribute("aria-label", `${point.category}: ${point.value}`);
      const label = this.getNode<SVGTextElement>(
        svg, "text", JSON.stringify(["funnel-label", point.category, point.series]), index
      );
      label.setAttribute("x", String(width / 2));
      label.setAttribute("y", String(y + segmentHeight * 0.64));
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("fill", "#fff");
      label.setAttribute("font-size", "12");
      label.textContent = `${point.category}: ${point.value}`;
    });
  }

  private drawWaterfall(
    svg: SVGSVGElement,
    points: DataPoint[],
    settings: VisualSettings,
    width: number,
    height: number
  ): void {
    const segments = layoutWaterfall(points);
    const minimum = Math.min(0, ...segments.map(segment => Math.min(segment.start, segment.end)));
    const maximum = Math.max(1, ...segments.map(segment => Math.max(segment.start, segment.end)));
    const domain = maximum - minimum || 1;
    const margin = { left: 44, right: 12, top: 16, bottom: 34 };
    const plotWidth = Math.max(1, width - margin.left - margin.right);
    const plotHeight = Math.max(1, height - margin.top - margin.bottom);
    const baseline = margin.top + maximum / domain * plotHeight;
    const slot = plotWidth / Math.max(segments.length, 1);
    segments.forEach(({ point, start, end }, segmentIndex) => {
      const top = margin.top + (maximum - Math.max(start, end)) / domain * plotHeight;
      const barHeight = Math.max(1, Math.abs(end - start) / domain * plotHeight);
      const rect = this.getNode<SVGRectElement>(
        svg, "rect", JSON.stringify(["waterfall", point.category, point.series]), segmentIndex
      );
      rect.setAttribute("x", String(margin.left + segmentIndex * slot + slot * 0.14));
      rect.setAttribute("y", String(top));
      rect.setAttribute("width", String(slot * 0.72));
      rect.setAttribute("height", String(barHeight));
      rect.setAttribute("fill", settings.gradient.enabled
        ? appendGradient(svg, settings.gradient, segmentIndex)
        : point.value >= 0 ? "#70AD47" : "#C0504D");
      rect.setAttribute("data-index", String(points.indexOf(point)));

      if (segmentIndex < segments.length - 1) {
        const connector = this.getNode<SVGLineElement>(
          svg, "line", JSON.stringify(["waterfall-connector", point.category, point.series]), segmentIndex
        );
        const y = margin.top + (maximum - end) / domain * plotHeight;
        connector.setAttribute("x1", String(margin.left + (segmentIndex + 1) * slot - slot * 0.14));
        connector.setAttribute("x2", String(margin.left + (segmentIndex + 1) * slot + slot * 0.14));
        connector.setAttribute("y1", String(y));
        connector.setAttribute("y2", String(y));
        connector.setAttribute("stroke", "#888");
        connector.setAttribute("stroke-dasharray", "3 2");
      }

      const label = this.getNode<SVGTextElement>(
        svg, "text", JSON.stringify(["waterfall-label", point.category, point.series]), segmentIndex
      );
      label.setAttribute("x", String(margin.left + segmentIndex * slot + slot / 2));
      label.setAttribute("y", String(height - margin.bottom + 16));
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("font-size", "10");
      label.setAttribute("fill", settings.title.color);
      label.textContent = point.category;
    });

    const baseLine = this.getNode<SVGLineElement>(svg, "line", "waterfall-baseline");
    baseLine.setAttribute("x1", String(margin.left));
    baseLine.setAttribute("x2", String(width - margin.right));
    baseLine.setAttribute("y1", String(baseline));
    baseLine.setAttribute("y2", String(baseline));
    baseLine.setAttribute("stroke", "#888");
  }

  private drawGauge(
    svg: SVGSVGElement,
    value: number,
    settings: VisualSettings,
    width: number,
    height: number
  ): void {
    const minimum = settings.gauge.minimum;
    const maximum = settings.gauge.maximum > minimum ? settings.gauge.maximum : minimum + 1;
    const clampedValue = clampGaugeValue(value, minimum, maximum);
    const ratio = (clampedValue - minimum) / (maximum - minimum);
    const cx = width / 2;
    const cy = height * 0.78;
    const radius = Math.min(width * 0.38, height * 0.62);
    const startAngle = Math.PI;
    const endAngle = Math.PI + ratio * Math.PI;
    const arc = this.getNode<SVGPathElement>(svg, "path", "gauge-background");
    const sx = cx + radius * Math.cos(startAngle);
    const sy = cy + radius * Math.sin(startAngle);
    const ex = cx + radius * Math.cos(0);
    const ey = cy + radius * Math.sin(0);
    arc.setAttribute("d", `M${sx},${sy} A${radius},${radius} 0 0 1 ${ex},${ey}`);
    arc.setAttribute("fill", "none");
    arc.setAttribute("stroke", "#e5e5e5");
    arc.setAttribute("stroke-width", "18");

    const valueArc = this.getNode<SVGPathElement>(svg, "path", "gauge-value");
    const vx = cx + radius * Math.cos(endAngle);
    const vy = cy + radius * Math.sin(endAngle);
    valueArc.setAttribute("d", `M${sx},${sy} A${radius},${radius} 0 ${ratio > 0.5 ? 1 : 0} 1 ${vx},${vy}`);
    valueArc.setAttribute("fill", "none");
    valueArc.setAttribute("stroke", settings.gradient.enabled
      ? appendGradient(svg, settings.gradient, 0)
      : "#5B9BD5");
    valueArc.setAttribute("stroke-width", "18");

    const valueText = this.getNode<SVGTextElement>(svg, "text", "gauge-value-label");
    valueText.setAttribute("x", String(cx));
    valueText.setAttribute("y", String(cy - 8));
    valueText.setAttribute("text-anchor", "middle");
    valueText.setAttribute("font-size", String(Math.max(18, Math.min(34, width / 8))));
    valueText.setAttribute("font-weight", "bold");
    valueText.setAttribute("fill", settings.title.color);
    valueText.textContent = String(value);

    const rangeText = this.getNode<SVGTextElement>(svg, "text", "gauge-range-label");
    rangeText.setAttribute("x", String(cx));
    rangeText.setAttribute("y", String(cy + 18));
    rangeText.setAttribute("text-anchor", "middle");
    rangeText.setAttribute("font-size", "11");
    rangeText.setAttribute("fill", settings.title.color);
    rangeText.textContent = `${minimum} — ${maximum}`;
  }

  private drawCard(
    svg: SVGSVGElement,
    point: DataPoint,
    settings: VisualSettings,
    width: number,
    height: number
  ): void {
    const value = this.getNode<SVGTextElement>(svg, "text", "card-value");
    value.setAttribute("x", String(width / 2));
    value.setAttribute("y", String(height * 0.58));
    value.setAttribute("text-anchor", "middle");
    value.setAttribute("font-size", String(Math.max(20, Math.min(52, width / 4))));
    value.setAttribute("font-weight", "600");
    value.setAttribute("fill", settings.title.color);
    value.setAttribute("data-index", String(this.getCurrentIndex(point)));
    value.textContent = String(point.value);

    const category = this.getNode<SVGTextElement>(svg, "text", "card-category");
    category.setAttribute("x", String(width / 2));
    category.setAttribute("y", String(height * 0.78));
    category.setAttribute("text-anchor", "middle");
    category.setAttribute("font-size", "12");
    category.setAttribute("fill", settings.title.color);
    category.textContent = point.category;
  }

  private drawMultiCard(
    svg: SVGSVGElement,
    points: DataPoint[],
    settings: VisualSettings,
    width: number,
    height: number
  ): void {
    const columns = Math.max(1, Math.ceil(Math.sqrt(points.length * width / Math.max(height, 1))));
    const rows = Math.ceil(points.length / columns);
    const cellWidth = width / columns;
    const cellHeight = height / rows;
    points.forEach((point, index) => {
      const x = index % columns * cellWidth;
      const y = Math.floor(index / columns) * cellHeight;
      const value = this.getNode<SVGTextElement>(
        svg, "text", JSON.stringify(["multi-card-value", point.category, point.series]), index
      );
      value.setAttribute("x", String(x + cellWidth / 2));
      value.setAttribute("y", String(y + cellHeight * 0.58));
      value.setAttribute("text-anchor", "middle");
      value.setAttribute("font-size", String(Math.max(14, Math.min(32, cellWidth / 5))));
      value.setAttribute("font-weight", "600");
      value.setAttribute("fill", settings.title.color);
      value.setAttribute("data-index", String(index));
      value.textContent = String(point.value);

      const label = this.getNode<SVGTextElement>(
        svg, "text", JSON.stringify(["multi-card-label", point.category, point.series]), index
      );
      label.setAttribute("x", String(x + cellWidth / 2));
      label.setAttribute("y", String(y + cellHeight * 0.82));
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("font-size", "11");
      label.setAttribute("fill", settings.title.color);
      label.textContent = settings.visualType === "kpi"
        ? `${point.category} · ${point.series}`
        : point.category;

      if (settings.visualType === "kpi") {
        const bar = this.getNode<SVGRectElement>(
          svg, "rect", JSON.stringify(["kpi-indicator", point.category, point.series]), index
        );
        bar.setAttribute("x", String(x + cellWidth * 0.15));
        bar.setAttribute("y", String(y + cellHeight * 0.9));
        bar.setAttribute("width", String(cellWidth * 0.7));
        bar.setAttribute("height", "4");
        bar.setAttribute("fill", point.value >= 0 ? "#70AD47" : "#C0504D");
      }
    });
  }

  private getCurrentIndex(point: DataPoint): number {
    return this.currentPoints.indexOf(point);
  }

  private currentPoints: DataPoint[] = [];

  public override render(
    svg: SVGSVGElement,
    points: DataPoint[],
    settings: VisualSettings,
    width: number,
    height: number
  ): void {
    this.currentPoints = points;
    super.render(svg, points, settings, width, height);
  }
}
