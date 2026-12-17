export interface TreemapRect<T> {
  item: T;
  x: number;
  y: number;
  width: number;
  height: number;
}

export function layoutTreemap<T extends { value: number }>(
  items: T[],
  width: number,
  height: number
): TreemapRect<T>[] {
  const positiveItems = items.filter(item => Number.isFinite(item.value) && item.value > 0);
  const result: TreemapRect<T>[] = [];

  const place = (
    group: T[],
    x: number,
    y: number,
    rectWidth: number,
    rectHeight: number
  ): void => {
    if (!group.length || rectWidth <= 0 || rectHeight <= 0) return;
    if (group.length === 1) {
      const item = group[0];
      if (item) result.push({ item, x, y, width: rectWidth, height: rectHeight });
      return;
    }

    const total = group.reduce((sum, item) => sum + item.value, 0);
    let accumulated = 0;
    let splitIndex = 1;
    let bestDifference = Number.POSITIVE_INFINITY;
    for (let index = 1; index < group.length; index += 1) {
      accumulated += group[index - 1]?.value ?? 0;
      const difference = Math.abs(total / 2 - accumulated);
      if (difference < bestDifference) {
        bestDifference = difference;
        splitIndex = index;
      }
    }

    const first = group.slice(0, splitIndex);
    const second = group.slice(splitIndex);
    const firstWeight = first.reduce((sum, item) => sum + item.value, 0);
    const ratio = firstWeight / total;
    if (rectWidth >= rectHeight) {
      const firstWidth = rectWidth * ratio;
      place(first, x, y, firstWidth, rectHeight);
      place(second, x + firstWidth, y, rectWidth - firstWidth, rectHeight);
    } else {
      const firstHeight = rectHeight * ratio;
      place(first, x, y, rectWidth, firstHeight);
      place(second, x, y + firstHeight, rectWidth, rectHeight - firstHeight);
    }
  };

  place(positiveItems, 0, 0, Math.max(width, 0), Math.max(height, 0));
  return result;
}
