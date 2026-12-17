import { DataPoint, VisualSettings } from "../core/types";
import { SvgVisual } from "./SvgVisual";

export class TableMatrixVisual extends SvgVisual {
  protected draw(
    svg: SVGSVGElement,
    points: DataPoint[],
    settings: VisualSettings,
    width: number,
    height: number
  ): void {
    if (!points.length) return;
    if (settings.visualType === "matrix") {
      this.drawMatrix(svg, points, settings, width, height);
    } else {
      this.drawTable(svg, points, settings, width, height);
    }
  }

  private drawTable(
    svg: SVGSVGElement,
    points: DataPoint[],
    settings: VisualSettings,
    width: number,
    height: number
  ): void {
    const rowHeight = Math.min(32, height / (points.length + 1));
    const columns = [
      { key: "category", label: "Category", get: (point: DataPoint) => point.category, width: 0.4 },
      { key: "series", label: "Series", get: (point: DataPoint) => point.series, width: 0.3 },
      { key: "value", label: "Value", get: (point: DataPoint) => String(point.value), width: 0.3 }
    ];
    this.drawHeader(svg, columns.map(column => column.label), columns.map(column => column.width), width, rowHeight, settings);
    points.slice(0, Math.max(0, Math.floor(height / Math.max(rowHeight, 1)) - 1))
      .forEach((point, rowIndex) => {
        const y = (rowIndex + 1) * rowHeight;
        if (rowIndex % 2 === 1) this.drawRowBackground(svg, rowIndex, width, y, rowHeight);
        let x = 0;
        columns.forEach(column => {
          const text = this.getNode<SVGTextElement>(
            svg, "text", JSON.stringify(["table", rowIndex, column.key]), rowIndex
          );
          text.setAttribute("x", String(x + 8));
          text.setAttribute("y", String(y + rowHeight * 0.68));
          text.setAttribute("font-size", "12");
          text.setAttribute("fill", settings.title.color);
          text.setAttribute("data-index", String(points.indexOf(point)));
          text.textContent = column.get(point);
          x += width * column.width;
        });
      });
  }

  private drawMatrix(
    svg: SVGSVGElement,
    points: DataPoint[],
    settings: VisualSettings,
    width: number,
    height: number
  ): void {
    const categories = [...new Set(points.map(point => point.category))];
    const series = [...new Set(points.map(point => point.series))];
    const rowHeight = Math.min(32, height / (categories.length + 1));
    const labelWidth = Math.min(160, width * 0.28);
    const cellWidth = Math.max(1, (width - labelWidth) / Math.max(series.length, 1));
    this.drawHeader(
      svg,
      ["Category", ...series],
      [labelWidth / width, ...series.map(() => cellWidth / width)],
      width,
      rowHeight,
      settings
    );
    categories.slice(0, Math.max(0, Math.floor(height / Math.max(rowHeight, 1)) - 1))
      .forEach((category, rowIndex) => {
        const y = (rowIndex + 1) * rowHeight;
        if (rowIndex % 2 === 1) this.drawRowBackground(svg, rowIndex, width, y, rowHeight);
        const rowLabel = this.getNode<SVGTextElement>(
          svg, "text", JSON.stringify(["matrix-row", category]), rowIndex
        );
        rowLabel.setAttribute("x", "8");
        rowLabel.setAttribute("y", String(y + rowHeight * 0.68));
        rowLabel.setAttribute("font-size", "12");
        rowLabel.setAttribute("fill", settings.title.color);
        rowLabel.textContent = category;
        series.forEach((seriesName, seriesIndex) => {
          const point = points.find(candidate =>
            candidate.category === category && candidate.series === seriesName
          );
          const value = this.getNode<SVGTextElement>(
            svg, "text", JSON.stringify(["matrix-value", category, seriesName]), rowIndex
          );
          value.setAttribute("x", String(labelWidth + seriesIndex * cellWidth + cellWidth - 8));
          value.setAttribute("y", String(y + rowHeight * 0.68));
          value.setAttribute("text-anchor", "end");
          value.setAttribute("font-size", "12");
          value.setAttribute("fill", settings.title.color);
          if (point) {
            value.setAttribute("data-index", String(points.indexOf(point)));
            value.textContent = String(point.value);
          } else {
            value.textContent = "";
          }
        });
      });
  }

  private drawHeader(
    svg: SVGSVGElement,
    labels: string[],
    proportions: number[],
    width: number,
    rowHeight: number,
    settings: VisualSettings
  ): void {
    const background = this.getNode<SVGRectElement>(svg, "rect", "table-header-background");
    background.setAttribute("x", "0");
    background.setAttribute("y", "0");
    background.setAttribute("width", String(width));
    background.setAttribute("height", String(rowHeight));
    background.setAttribute("fill", "#E9EFF7");
    let x = 0;
    labels.forEach((label, index) => {
      const text = this.getNode<SVGTextElement>(svg, "text", JSON.stringify(["table-header", index]));
      text.setAttribute("x", String(x + 8));
      text.setAttribute("y", String(rowHeight * 0.68));
      text.setAttribute("font-size", "12");
      text.setAttribute("font-weight", "bold");
      text.setAttribute("fill", settings.title.color);
      text.textContent = label;
      x += width * (proportions[index] ?? 0);
    });
  }

  private drawRowBackground(
    svg: SVGSVGElement,
    rowIndex: number,
    width: number,
    y: number,
    rowHeight: number
  ): void {
    const background = this.getNode<SVGRectElement>(
      svg, "rect", JSON.stringify(["table-row-background", rowIndex])
    );
    background.setAttribute("x", "0");
    background.setAttribute("y", String(y));
    background.setAttribute("width", String(width));
    background.setAttribute("height", String(rowHeight));
    background.setAttribute("fill", "#F8F9FB");
  }
}
