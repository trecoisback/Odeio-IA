import { BasicFilter, IBasicFilter, IFilterColumnTarget } from "powerbi-models";
import powerbi from "powerbi-visuals-api";

export type SlicerValue = string | number | boolean;

export interface SlicerItem {
  key: string;
  label: string;
  value: SlicerValue;
}

export function getSlicerTarget(
  source: Pick<powerbi.DataViewMetadataColumn, "queryName" | "displayName"> | undefined
): IFilterColumnTarget | undefined {
  const queryName = source?.queryName;
  const displayName = source?.displayName;
  if (!queryName || !displayName) return undefined;
  const separator = queryName.indexOf(".");
  if (separator <= 0 || separator === queryName.length - 1) return undefined;
  return {
    table: queryName.substring(0, separator),
    column: displayName
  };
}

export function getSlicerItems(
  values: readonly unknown[] | undefined
): SlicerItem[] {
  if (!values) return [];
  return values.flatMap((rawValue) => {
    const value = rawValue instanceof Date ? rawValue.toISOString() : rawValue;
    if (!isSlicerValue(value)) return [];
    return [{
      key: JSON.stringify([typeof value, value]),
      label: rawValue instanceof Date ? rawValue.toLocaleDateString() : String(value),
      value
    }];
  });
}

export function getSlicerSelection(
  filters: readonly unknown[] | undefined,
  target: IFilterColumnTarget | undefined
): Set<string> {
  const selected = new Set<string>();
  if (!target) return selected;

  for (const filter of filters ?? []) {
    if (!isBasicFilterForTarget(filter, target)) continue;
    filter.values.forEach((value: unknown) => {
      if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
        selected.add(JSON.stringify([typeof value, value]));
      }
    });
  }
  return selected;
}

function isBasicFilterForTarget(
  filter: unknown,
  target: IFilterColumnTarget
): filter is IBasicFilter {
  if (!filter || typeof filter !== "object") return false;
  if (
    !("$schema" in filter)
    || typeof filter.$schema !== "string"
    || !("filterType" in filter)
    || typeof filter.filterType !== "number"
    || !("operator" in filter)
    || filter.operator !== "In"
    || !("values" in filter)
    || !Array.isArray(filter.values)
    || !filter.values.every(isSlicerValue)
    || !("target" in filter)
  ) {
    return false;
  }

  const filterTarget = filter.target;
  return Boolean(
    filterTarget
    && !Array.isArray(filterTarget)
    && typeof filterTarget === "object"
    && "table" in filterTarget
    && "column" in filterTarget
    && filterTarget.table === target.table
    && filterTarget.column === target.column
  );
}

function isSlicerValue(value: unknown): value is SlicerValue {
  return typeof value === "string" || typeof value === "number" || typeof value === "boolean";
}

export function createSlicerFilter(
  target: IFilterColumnTarget,
  values: SlicerValue[]
): IBasicFilter {
  if (!values.length) {
    throw new Error("A slicer filter requires at least one selected value.");
  }
  return {
    $schema: BasicFilter.schemaUrl,
    ...new BasicFilter(target, "In", values)
  };
}
