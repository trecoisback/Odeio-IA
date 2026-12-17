import powerbi from "powerbi-visuals-api";
import { IFilterColumnTarget } from "powerbi-models";
import { mapCategorical } from "./core/dataModel";
import {
  createSlicerFilter,
  getSlicerItems,
  getSlicerSelection,
  getSlicerTarget,
  SlicerItem
} from "./core/slicer";
import { readSettings } from "./core/settings";
import { DataPoint, VisualSettings } from "./core/types";
import { BarAndColumnVisual } from "./visuals/BarAndColumnVisual";
import { LineAreaVisual } from "./visuals/LineAreaVisual";
import { CircleVisual } from "./visuals/CircleVisual";
import { TreemapVisual } from "./visuals/TreemapVisual";
import { SvgVisual } from "./visuals/SvgVisual";
import { SummaryVisual } from "./visuals/SummaryVisual";
import { ComboVisual } from "./visuals/ComboVisual";
import { RibbonVisual } from "./visuals/RibbonVisual";
import { TableMatrixVisual } from "./visuals/TableMatrixVisual";
import { SlicerVisual } from "./visuals/SlicerVisual";

export class Visual implements powerbi.extensibility.visual.IVisual {
  private readonly host: powerbi.extensibility.visual.IVisualHost;
  private readonly selectionManager: powerbi.extensibility.ISelectionManager;
  private readonly root: HTMLElement;
  private readonly svg: SVGSVGElement;
  private readonly slicerVisual = new SlicerVisual();
  private settings: VisualSettings;
  private points: DataPoint[] = [];
  private slicerItems: SlicerItem[] = [];
  private slicerSelected = new Set<string>();
  private slicerTarget?: IFilterColumnTarget;
  private slicerWidth = 1;
  private slicerHeight = 1;
  private readonly selectionHandler: (event: MouseEvent) => void;
  private readonly keyboardHandler: (event: KeyboardEvent) => void;

  constructor(options?: powerbi.extensibility.visual.VisualConstructorOptions) {
    if (!options) {
      throw new Error("Power BI visual constructor options are required.");
    }
    this.host = options.host;
    this.selectionManager = this.host.createSelectionManager();
    this.root = options.element;
    this.settings = readSettings();
    this.svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    this.svg.setAttribute("role", "img");
    this.svg.setAttribute("aria-label", "Native Power BI visual");
    this.selectionHandler = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const target = event.target;
      if (this.settings.visualType === "slicer") {
        this.handleSlicerControl(target);
        return;
      }

      const rawIndex = target.getAttribute("data-index");
      if (rawIndex === null) return;
      const point = this.points[Number(rawIndex)];
      if (!point?.identity) return;
      void this.selectionManager.select(point.identity, event.ctrlKey || event.metaKey);
    };
    this.keyboardHandler = (event: KeyboardEvent) => {
      if ((event.key !== "Enter" && event.key !== " ") || this.settings.visualType !== "slicer") return;
      if (!(event.target instanceof Element)) return;
      if (this.handleSlicerControl(event.target)) event.preventDefault();
    };
    this.svg.addEventListener("click", this.selectionHandler);
    this.svg.addEventListener("keydown", this.keyboardHandler);
    this.root.replaceChildren(this.svg);
  }

  public update(options: powerbi.extensibility.visual.VisualUpdateOptions): void {
    this.settings = readSettings(options.dataViews?.[0]);
    const width = Math.max(options.viewport.width, 1);
    const height = Math.max(options.viewport.height - (this.settings.title.show ? 36 : 0), 1);
    if (this.settings.visualType === "slicer") {
      const category = options.dataViews?.[0]?.categorical?.categories?.[0];
      const slicerHeight = Math.max(options.viewport.height, 1);
      this.points = [];
      this.slicerItems = getSlicerItems(category?.values);
      this.slicerTarget = getSlicerTarget(category?.source);
      this.slicerSelected = getSlicerSelection(options.jsonFilters, this.slicerTarget);
      this.slicerWidth = width;
      this.slicerHeight = slicerHeight;
      this.svg.setAttribute("role", "group");
      this.svg.setAttribute("aria-label", "Category slicer");
      this.svg.setAttribute("viewBox", `0 0 ${width} ${slicerHeight}`);
      this.svg.setAttribute("width", String(width));
      this.svg.setAttribute("height", String(slicerHeight));
      this.renderTitle(width);
      this.renderSlicer();
      this.renderLegend(width, slicerHeight);
      return;
    }

    this.points = mapCategorical(options.dataViews?.[0], this.host);
    this.svg.setAttribute("role", "img");
    this.svg.setAttribute("aria-label", "Native Power BI visual");
    this.svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    this.svg.setAttribute("width", String(width));
    this.svg.setAttribute("height", String(height));
    this.getRenderer().render(this.svg, this.points, this.settings, width, height);
    this.renderTitle(width);
    this.renderLegend(width, height);
  }

  private getRenderer(): SvgVisual {
    switch (this.settings.visualType) {
      case "clusteredBar":
      case "clusteredColumn":
      case "stackedBar":
      case "stackedColumn":
      case "stackedBar100":
      case "stackedColumn100":
        return new BarAndColumnVisual();
      case "line":
      case "area":
      case "stackedArea":
      case "stackedArea100":
        return new LineAreaVisual();
      case "pie":
      case "donut":
      case "scatter":
      case "bubble":
        return new CircleVisual();
      case "treemap":
        return new TreemapVisual();
      case "funnel":
      case "waterfall":
      case "gauge":
      case "card":
      case "multiCard":
      case "kpi":
        return new SummaryVisual();
      case "combo":
        return new ComboVisual();
      case "ribbon":
        return new RibbonVisual();
      case "table":
      case "matrix":
        return new TableMatrixVisual();
      default:
        return new BarAndColumnVisual();
    }
  }

  private renderSlicer(): void {
    this.slicerVisual.render(
      this.svg,
      this.slicerItems,
      this.slicerSelected,
      this.slicerWidth,
      this.slicerHeight,
      Boolean(this.slicerTarget),
      this.settings.title.show ? 42 : 10
    );
  }

  private handleSlicerControl(target: Element): boolean {
    const pageControl = target.closest("[data-slicer-page]");
    if (pageControl) {
      if (pageControl.getAttribute("aria-disabled") !== "true") {
        this.slicerVisual.movePage(Number(pageControl.getAttribute("data-slicer-page")));
        this.renderSlicer();
      }
      return true;
    }
    if (target.closest("[data-slicer-clear]")) {
      this.clearSlicerSelection();
      return true;
    }
    const rawIndex = target.closest("[data-slicer-index]")?.getAttribute("data-slicer-index");
    if (rawIndex !== null && rawIndex !== undefined) {
      this.toggleSlicerItem(Number(rawIndex));
      return true;
    }
    return false;
  }

  private toggleSlicerItem(index: number): void {
    const item = this.slicerItems[index];
    if (!item || !this.slicerTarget) return;
    const previousValues = this.getSelectedSlicerValues(this.slicerSelected);
    const nextSelected = new Set(this.slicerSelected);
    if (nextSelected.has(item.key)) {
      nextSelected.delete(item.key);
    } else {
      nextSelected.add(item.key);
    }
    this.slicerSelected = nextSelected;
    this.applySlicerSelection(nextSelected, previousValues);
    this.renderSlicer();
  }

  private clearSlicerSelection(): void {
    if (!this.slicerTarget || !this.slicerSelected.size) return;
    const previousValues = this.getSelectedSlicerValues(this.slicerSelected);
    this.slicerSelected = new Set();
    this.applySlicerSelection(this.slicerSelected, previousValues);
    this.renderSlicer();
  }

  private getSelectedSlicerValues(selected: Set<string>): (string | number | boolean)[] {
    return this.slicerItems
      .filter(item => selected.has(item.key))
      .map(item => item.value);
  }

  private applySlicerSelection(
    selected: Set<string>,
    previousValues: (string | number | boolean)[]
  ): void {
    if (!this.slicerTarget) return;
    const values = this.getSelectedSlicerValues(selected);
    if (values.length) {
      this.host.applyJsonFilter(
        createSlicerFilter(this.slicerTarget, values),
        "general",
        "filter",
        powerbi.FilterAction.merge
      );
    } else if (previousValues.length) {
      this.host.applyJsonFilter(
        createSlicerFilter(this.slicerTarget, previousValues),
        "general",
        "filter",
        powerbi.FilterAction.remove
      );
    }
  }

  private renderTitle(width: number): void {
    const ns = "http://www.w3.org/2000/svg";
    const previous = this.svg.querySelector('[data-decoration="title"]');
    if (!this.settings.title.show) {
      previous?.remove();
      return;
    }
    const title = previous instanceof SVGTextElement
      ? previous
      : document.createElementNS(ns, "text");
    title.setAttribute("data-decoration", "title");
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
    if (!title.parentNode) this.svg.appendChild(title);
  }

  private renderLegend(width: number, height: number): void {
    const previous = this.svg.querySelector('[data-decoration="legend"]');
    const supported = [
      "clusteredBar", "clusteredColumn", "stackedBar", "stackedColumn",
      "stackedBar100", "stackedColumn100", "line", "area", "stackedArea",
      "stackedArea100", "pie", "donut", "scatter", "bubble", "treemap", "combo", "ribbon"
    ].includes(this.settings.visualType);
    if (!this.settings.legend.show || !supported) {
      previous?.remove();
      return;
    }

    const ns = "http://www.w3.org/2000/svg";
    const group = previous instanceof SVGGElement
      ? previous
      : document.createElementNS(ns, "g");
    group.setAttribute("data-decoration", "legend");
    group.replaceChildren();
    const usesCategories = ["pie", "donut", "treemap", "bubble"].includes(this.settings.visualType);
    const labels = [...new Set(this.points.map(point =>
      usesCategories ? point.category : point.series
    ))];
    const vertical = this.settings.legend.position === "left" || this.settings.legend.position === "right";
    const right = this.settings.legend.position === "right";
    const bottom = this.settings.legend.position === "bottom";
    const top = this.settings.legend.position === "top";
    const startX = right ? Math.max(8, width - 122) : 8;
    const startY = bottom ? Math.max(16, height - 8 - labels.length * 18) : top ? 38 : 20;

    if (this.settings.legend.title) {
      const title = document.createElementNS(ns, "text");
      title.setAttribute("x", String(startX));
      title.setAttribute("y", String(startY));
      title.setAttribute("font-size", String(this.settings.legend.fontSize));
      title.setAttribute("font-weight", "bold");
      title.setAttribute("fill", this.settings.title.color);
      title.textContent = this.settings.legend.title;
      group.appendChild(title);
    }

    labels.forEach((label, index) => {
      const row = vertical ? index : 0;
      const column = vertical ? 0 : index;
      const x = startX + column * 112;
      const y = startY + row * 18 + (this.settings.legend.title ? 16 : 0);
      const marker = document.createElementNS(ns, "rect");
      marker.setAttribute("x", String(x));
      marker.setAttribute("y", String(y - 9));
      marker.setAttribute("width", "10");
      marker.setAttribute("height", "10");
      marker.setAttribute("fill", `hsl(${210 + index * 38} 55% 55%)`);
      group.appendChild(marker);

      const text = document.createElementNS(ns, "text");
      text.setAttribute("x", String(x + 15));
      text.setAttribute("y", String(y));
      text.setAttribute("font-size", String(this.settings.legend.fontSize));
      text.setAttribute("fill", this.settings.title.color);
      text.textContent = label;
      group.appendChild(text);
    });

    if (!group.parentNode) this.svg.appendChild(group);
  }

  public destroy(): void {
    this.root.replaceChildren();
  }
}
