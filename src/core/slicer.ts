import { BasicFilter, IBasicFilter, IFilter, IFilterColumnTarget } from "powerbi-models";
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
    if (typeof value !== "string" && typeof value !== "number" && typeof value !== "boolean") {
      return [];
    }
    return [{
      key: JSON.stringify([typeof value, value]),
      label: rawValue instanceof Date ? rawValue.toLocaleDateString() : String(value),
      value
    }];
  });
}

export function getSlicerSelection(
  filters: IFilter[] | undefined,
  target: IFilterColumnTarget | undefined
): Set<string> {
  const selected = new Set<string>();
  if (!target) return selected;

  for (const filter of filters ?? []) {
    if (!("operator" in filter) || filter.operator !== "In") continue;
    if (!("values" in filter) || !Array.isArray(filter.values)) continue;
    const filterTarget = filter.target;
    if (
      !filterTarget
      || Array.isArray(filterTarget)
      || typeof filterTarget !== "object"
      || !("table" in filterTarget)
      || !("column" in filterTarget)
      || filterTarget.table !== target.table
      || filterTarget.column !== target.column
    ) {
      continue;
    }

    filter.values.forEach(value => {
      if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
        selected.add(JSON.stringify([typeof value, value]));
      }
    });
  }
  return selected;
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
