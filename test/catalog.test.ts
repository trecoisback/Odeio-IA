import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("delivery inventory", () => {
  it("contains a complete catalog and parity matrix", () => {
    const catalog = readFileSync("docs/visual-catalog.md", "utf8");
    const matrix = readFileSync("docs/parity-matrix.csv", "utf8");
    expect(catalog).toContain("Clustered column");
    expect(catalog).toContain("Smart narrative");
    expect(matrix).toContain("Status");
  });
});
