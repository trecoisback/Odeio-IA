import { describe, expect, it } from "vitest";
import { easing, transitionStyle } from "../src/core/animation";
import { getGradientId } from "../src/core/gradient";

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
});
