import { DataPoint, VisualSettings } from "../core/types";

export abstract class SvgVisual {
  protected abstract draw(
    svg: SVGSVGElement,
    points: DataPoint[],
    settings: VisualSettings,
    width: number,
    height: number
  ): void;

  public render(
    svg: SVGSVGElement,
    points: DataPoint[],
    settings: VisualSettings,
    width: number,
    height: number
  ): void {
    svg.replaceChildren();
    this.draw(svg, points, settings, width, height);
  }
}
