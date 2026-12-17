import powerbi from "powerbi-visuals-api";
import { VisualSettings } from "./types";

export function getValue<T>(
  objects: powerbi.DataViewObjects | undefined,
  group: string,
  property: string,
  fallback: T
): T {
  const value = objects?.[group]?.[property];
  if (typeof value === "object" && value !== null && "solid" in value) {
    const fill = value as { solid?: { color?: T } };
    if (fill.solid?.color !== undefined) return fill.solid.color;
  }
  return (value as T) ?? fallback;
}

export function readSettings(dataView?: powerbi.DataView): VisualSettings {
  const objects = dataView?.metadata?.objects;
  return {
    visualType: getValue(objects, "general", "visualType", "clusteredColumn"),
    title: {
      show: getValue(objects, "title", "show", true),
      text: getValue(objects, "title", "text", "Native Power BI Visual"),
      fontFamily: getValue(objects, "title", "fontFamily", "Segoe UI"),
      fontSize: getValue(objects, "title", "fontSize", 14),
      bold: getValue(objects, "title", "bold", true),
      italic: getValue(objects, "title", "italic", false),
      underline: getValue(objects, "title", "underline", false),
      alignment: getValue(objects, "title", "alignment", "left"),
      color: getValue(objects, "title", "color", "#252423"),
      background: getValue(objects, "title", "background", "transparent")
    },
    legend: {
      show: getValue(objects, "legend", "show", true),
      position: getValue(objects, "legend", "position", "right"),
      title: getValue(objects, "legend", "title", ""),
      fontSize: getValue(objects, "legend", "fontSize", 10)
    },
    gradient: {
      enabled: getValue(objects, "gradient", "enabled", false),
      kind: getValue(objects, "gradient", "kind", "linear"),
      startColor: getValue(objects, "gradient", "startColor", "#5B9BD5"),
      endColor: getValue(objects, "gradient", "endColor", "#70AD47"),
      angle: getValue(objects, "gradient", "angle", 90)
    },
    animation: {
      enabled: getValue(objects, "animation", "enabled", true),
      mode: getValue(objects, "animation", "mode", "grow"),
      duration: getValue(objects, "animation", "duration", 600),
      delay: getValue(objects, "animation", "delay", 0),
      stagger: getValue(objects, "animation", "stagger", 60)
    },
    gauge: {
      minimum: getValue(objects, "gauge", "minimum", 0),
      maximum: getValue(objects, "gauge", "maximum", 100)
    }
  };
}
