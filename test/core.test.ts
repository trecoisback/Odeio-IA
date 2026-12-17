import { describe, expect, it } from "vitest";
import { easing, transitionStyle } from "../src/core/animation";
import { getGradientId } from "../src/core/gradient";
import { buildStackedValues } from "../src/core/stackedData";
import { layoutTreemap } from "../src/core/treemapLayout";

describe("shared visual primitives", () => {
  it("uses a distinct easing for expand and sequential animation", () => {
    expect(easing("expand")).not.toBe(easing("fade"));
    expect(easing("sequential")).toContain("cubic-bezier");
  });

  it("includes stagger only when animation is enabled", () => {
    expect(transitionStyle({
      enabled: true, mode: "sequential", duration: 700,
      delay: 20, stagger: 50, loop: false
    }, 2)).toContain("120ms");
    expect(transitionStyle({
      enabled: false, mode: "fade", duration: 700,
      delay: 20, stagger: 50, loop: false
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
});
