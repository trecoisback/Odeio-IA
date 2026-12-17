import { describe, expect, it } from "vitest";
import { easing, transitionStyle } from "../src/core/animation";
import { getGradientId } from "../src/core/gradient";
import { buildStackedValues } from "../src/core/stackedData";
import { layoutTreemap } from "../src/core/treemapLayout";
import { clampGaugeValue, layoutFunnel, layoutWaterfall } from "../src/core/otherLayouts";
import { layoutRibbon } from "../src/core/ribbonLayout";
import {
  createSlicerFilter,
  getSlicerItems,
  getSlicerSelection,
  getSlicerTarget
} from "../src/core/slicer";

describe("shared visual primitives", () => {
  it("uses a distinct easing for expand and sequential animation", () => {
    expect(easing("expand")).not.toBe(easing("fade"));
    expect(easing("sequential")).toContain("cubic-bezier");
  });

  it("includes stagger only when animation is enabled", () => {
    expect(transitionStyle({
      enabled: true, mode: "sequential", duration: 700,
      delay: 20, stagger: 50
    }, 2)).toContain("120ms");
    expect(transitionStyle({
      enabled: false, mode: "fade", duration: 700,
      delay: 20, stagger: 50
    }, 2)).toBe("");
  });

  it("creates deterministic gradient identifiers", () => {
    expect(getGradientId({
      enabled: true, kind: "linear", startColor: "#000",
      endColor: "#fff", angle: 90
    }, 3)).toBe("native-gradient-linear-3");
  });

  it("normalizes each 100% stack independently and fills missing series with zero", () => {
    const points = [
      { category: "A", series: "North", value: 3 },
      { category: "A", series: "South", value: 1 },
      { category: "B", series: "North", value: 2 }
    ];
    const values = buildStackedValues(points, ["A", "B"], ["North", "South"], true);

    expect(values.get("A")?.get("North")).toBe(0.75);
    expect(values.get("A")?.get("South")).toBe(0.25);
    expect(values.get("B")?.get("North")).toBe(1);
    expect(values.get("B")?.get("South")).toBe(0);
  });

  it("keeps raw values for regular stacks and returns zero for empty percent groups", () => {
    const points = [{ category: "A", series: "North", value: 7 }];
    expect(buildStackedValues(points, ["A"], ["North"], false).get("A")?.get("North")).toBe(7);
    expect(buildStackedValues([], ["Empty"], ["North"], true).get("Empty")?.get("North")).toBe(0);
  });

  it("normalizes positive and negative stacks independently", () => {
    const points = [
      { category: "A", series: "Positive A", value: 3 },
      { category: "A", series: "Positive B", value: 1 },
      { category: "A", series: "Negative", value: -2 }
    ];
    const values = buildStackedValues(
      points,
      ["A"],
      ["Positive A", "Positive B", "Negative"],
      true
    );

    expect(values.get("A")?.get("Positive A")).toBe(0.75);
    expect(values.get("A")?.get("Positive B")).toBe(0.25);
    expect(values.get("A")?.get("Negative")).toBe(-1);
  });

  it("lays out non-overlapping treemap rectangles with value-proportional areas", () => {
    const data = [{ value: 3 }, { value: 1 }, { value: 0 }];
    const rectangles = layoutTreemap(data, 100, 50);
    const areaForLargest = rectangles[0].width * rectangles[0].height;

    expect(rectangles).toHaveLength(2);
    expect(areaForLargest).toBeCloseTo(3750, 5);
    expect(rectangles.reduce((sum, rect) => sum + rect.width * rect.height, 0)).toBeCloseTo(5000, 5);
    expect(rectangles.every(rect => rect.width > 0 && rect.height > 0)).toBe(true);
  });

  it("orders funnel stages by value and keeps each row within the requested viewport", () => {
    const points = [
      { category: "Small", series: "S", value: 2 },
      { category: "Large", series: "S", value: 10 }
    ];
    const layout = layoutFunnel(points, 200, 80);

    expect(layout[0]?.point.category).toBe("Large");
    expect(layout[0]?.width).toBe(200);
    expect(layout[1]?.width).toBe(40);
    expect(layout[1]?.y).toBe(40);
  });

  it("calculates waterfall running totals including negative changes", () => {
    const points = [
      { category: "Start", series: "S", value: 10 },
      { category: "Cost", series: "S", value: -3 },
      { category: "Growth", series: "S", value: 5 }
    ];
    const layout = layoutWaterfall(points);

    expect(layout.map(segment => segment.cumulative)).toEqual([10, 7, 12]);
    expect(layout[1]?.start).toBe(10);
    expect(layout[1]?.end).toBe(7);
  });

  it("clamps gauge values and tolerates invalid ranges", () => {
    expect(clampGaugeValue(120, 0, 100)).toBe(100);
    expect(clampGaugeValue(-10, 0, 100)).toBe(0);
    expect(clampGaugeValue(12, 10, 5)).toBe(12);
  });

  it("ranks ribbon series separately for each category", () => {
    const points = [
      { category: "A", series: "North", value: 8 },
      { category: "A", series: "South", value: 3 },
      { category: "B", series: "North", value: 2 },
      { category: "B", series: "South", value: 7 }
    ];
    const layout = layoutRibbon(points, ["A", "B"], ["North", "South"], 10, 40);
    expect(layout.find(item => item.category === "A" && item.series === "North")?.rank).toBe(0);
    expect(layout.find(item => item.category === "B" && item.series === "South")?.rank).toBe(0);
  });

  it("builds a basic slicer filter for the category column and restores selected values", () => {
    const target = getSlicerTarget({
      queryName: "Sales.Region",
      displayName: "Region"
    });
    expect(target).toEqual({ table: "Sales", column: "Region" });
    if (!target) throw new Error("Expected a valid slicer filter target.");

    const filter = createSlicerFilter(target, ["East", "West"]);
    expect(filter.operator).toBe("In");
    expect(filter.values).toEqual(["East", "West"]);
    expect([...getSlicerSelection([filter], target)]).toEqual([
      JSON.stringify(["string", "East"]),
      JSON.stringify(["string", "West"])
    ]);
    expect(getSlicerSelection([filter], { table: "Sales", column: "Country" })).toEqual(new Set());
    expect(() => createSlicerFilter(target, [])).toThrow("requires at least one selected value");
  });

  it("creates distinct slicer entries for values with different types", () => {
    const items = getSlicerItems([1, "1", false, null]);
    expect(items.map(item => item.label)).toEqual(["1", "1", "false"]);
    expect(new Set(items.map(item => item.key)).size).toBe(3);
  });
});
