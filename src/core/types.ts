import powerbi from "powerbi-visuals-api";

export type VisualType =
  | "clusteredBar"
  | "clusteredColumn"
  | "stackedBar"
  | "stackedColumn"
  | "stackedBar100"
  | "stackedColumn100"
  | "line"
  | "area"
  | "stackedArea"
  | "stackedArea100"
  | "pie"
  | "donut"
  | "scatter"
  | "bubble"
  | "treemap"
  | "funnel"
  | "waterfall"
  | "gauge"
  | "card"
  | "multiCard"
  | "kpi"
  | "combo"
  | "ribbon"
  | "table"
  | "matrix"
  | "slicer";

export interface DataPoint {
  category: string;
  series: string;
  value: number;
  identity?: powerbi.visuals.ISelectionId;
  highlightedValue?: number;
}

export interface GradientSettings {
  enabled: boolean;
  kind: "linear" | "radial" | "value";
  startColor: string;
  endColor: string;
  angle: number;
}

export interface AnimationSettings {
  enabled: boolean;
  mode: "fade" | "grow" | "expand" | "slide" | "sequential";
  duration: number;
  delay: number;
  stagger: number;
}

export interface VisualSettings {
  visualType: VisualType;
  title: {
    show: boolean;
    text: string;
    fontFamily: string;
    fontSize: number;
    bold: boolean;
    italic: boolean;
    underline: boolean;
    alignment: "left" | "center" | "right";
    color: string;
    background: string;
  };
  legend: {
    show: boolean;
    position: "top" | "bottom" | "left" | "right";
    title: string;
    fontSize: number;
  };
  gradient: GradientSettings;
  animation: AnimationSettings;
  gauge: {
    minimum: number;
    maximum: number;
  };
}
