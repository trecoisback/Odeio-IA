import powerbi from "powerbi-visuals-api";
import { mapCategorical } from "./core/dataModel";
import { readSettings } from "./core/settings";
import { DataPoint, VisualSettings } from "./core/types";
import { BarAndColumnVisual } from "./visuals/BarAndColumnVisual";
import { LineAreaVisual } from "./visuals/LineAreaVisual";
import { CircleVisual } from "./visuals/CircleVisual";
import { TreemapVisual } from "./visuals/TreemapVisual";
import { SvgVisual } from "./visuals/SvgVisual";

export class Visual implements powerbi.extensibility.visual.IVisual {
  private readonly host: powerbi.extensibility.visual.IVisualHost;
  private readonly selectionManager: powerbi.extensibility.ISelectionManager;
  private readonly root: HTMLElement;
  private readonly svg: SVGSVGElement;
  private settings: VisualSettings;
  private points: DataPoint[] = [];
  private readonly selectionHandler: (event: MouseEvent) => void;

  constructor(options: powerbi.extensibility.visual.VisualConstructorOptions) {
    this.host = options.host;
    this.selectionManager = this.host.createSelectionManager();
    this.root = options.element;
    this.settings = readSettings();
    this.svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    this.svg.setAttribute("role", "img");
    this.svg.setAttribute("aria-label", "Native Power BI visual");
    this.selectionHandler = (event: MouseEvent) => {
      const target = event.target as SVGElement;
      const rawIndex = target.getAttribute("data-index");
      if (rawIndex === null) return;
      const point = this.points[Number(rawIndex)];
      if (!point?.identity) return;
      void this.selectionManager.select(point.identity, event.ctrlKey || event.metaKey);
    };
    this.svg.addEventListener("click", this.selectionHandler);
    this.root.replaceChildren(this.svg);
  }

  public update(options: powerbi.extensibility.visual.VisualUpdateOptions): void {
    this.settings = readSettings(options.dataViews?.[0]);
    this.points = mapCategorical(options.dataViews?.[0], this.host);
    const width = Math.max(options.viewport.width, 1);
    const height = Math.max(options.viewport.height - (this.settings.title.show ? 36 : 0), 1);
    this.svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    this.svg.setAttribute("width", String(width));
    this.svg.setAttribute("height", String(height));
    this.getRenderer().render(this.svg, this.points, this.settings, width, height);
    this.renderTitle(width);
  }

  private getRenderer(): SvgVisual {
    switch (this.settings.visualType) {
      case "clusteredBar":
      case "clusteredColumn":
      case "stackedBar":
      case "stackedColumn":
        return new BarAndColumnVisual();
      case "line":
      case "area":
        return new LineAreaVisual();
      case "pie":
      case "donut":
      case "scatter":
        return new CircleVisual();
      case "treemap":
        return new TreemapVisual();
      default:
        return new BarAndColumnVisual();
    }
  }

  private renderTitle(width: number): void {
    const ns = "http://www.w3.org/2000/svg";
    if (!this.settings.title.show) return;
    const title = document.createElementNS(ns, "text");
    title.setAttribute("x", this.settings.title.alignment === "left"
      ? "8"
      : this.settings.title.alignment === "right" ? String(width - 8) : String(width / 2));
    title.setAttribute("y", "20");
    title.setAttribute("text-anchor", this.settings.title.alignment === "left"
      ? "start"
      : this.settings.title.alignment === "right" ? "end" : "middle");
    title.setAttribute("fill", this.settings.title.color);
    title.setAttribute("font-family", this.settings.title.fontFamily);
    title.setAttribute("font-size", String(this.settings.title.fontSize));
    title.setAttribute("font-weight", this.settings.title.bold ? "bold" : "normal");
    title.setAttribute("font-style", this.settings.title.italic ? "italic" : "normal");
    title.setAttribute("text-decoration", this.settings.title.underline ? "underline" : "none");
    title.textContent = this.settings.title.text;
    this.svg.appendChild(title);
  }

  public destroy(): void {
    this.root.replaceChildren();
  }
}
