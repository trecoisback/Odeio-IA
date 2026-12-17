import { SlicerItem } from "../core/slicer";

const svgNamespace = "http://www.w3.org/2000/svg";

export class SlicerVisual {
  private page = 0;
  private pageSize = 1;

  public movePage(direction: number): void {
    this.page = Math.max(0, this.page + direction);
  }

  public render(
    svg: SVGSVGElement,
    items: SlicerItem[],
    selected: Set<string>,
    width: number,
    height: number,
    filterReady: boolean,
    contentTop: number
  ): void {
    svg.querySelector('[data-decoration="slicer"]')?.remove();
    const group = document.createElementNS(svgNamespace, "g");
    group.setAttribute("data-decoration", "slicer");
    svg.appendChild(group);

    const header = document.createElementNS(svgNamespace, "text");
    header.setAttribute("x", "10");
    header.setAttribute("y", String(contentTop));
    header.setAttribute("font-size", "12");
    header.setAttribute("font-weight", "600");
    header.setAttribute("fill", "#252423");
    header.textContent = filterReady ? "Selecione uma ou mais categorias" : "Campo não disponível para filtro";
    group.appendChild(header);

    if (!filterReady) return;
    if (!items.length) {
      const empty = document.createElementNS(svgNamespace, "text");
      empty.setAttribute("x", "10");
      empty.setAttribute("y", "44");
      empty.setAttribute("font-size", "12");
      empty.setAttribute("fill", "#605e5c");
      empty.textContent = "Adicione uma coluna com valores compatíveis em Categoria.";
      group.appendChild(empty);
      return;
    }

    const clear = document.createElementNS(svgNamespace, "g");
    clear.setAttribute("data-slicer-clear", "true");
    clear.setAttribute("role", "button");
    clear.setAttribute("tabindex", "0");
    clear.setAttribute("aria-label", "Limpar seleção do slicer");
    clear.setAttribute("opacity", selected.size ? "1" : "0.45");
    clear.style.cursor = selected.size ? "pointer" : "default";
    const clearLabel = document.createElementNS(svgNamespace, "text");
    clearLabel.setAttribute("x", String(Math.max(10, width - 94)));
    clearLabel.setAttribute("y", String(contentTop));
    clearLabel.setAttribute("font-size", "11");
    clearLabel.setAttribute("fill", "#0078d4");
    clearLabel.textContent = "Limpar";
    clear.appendChild(clearLabel);
    group.appendChild(clear);

    const rowHeight = 28;
    const listTop = contentTop + 14;
    const footerHeight = 28;
    this.pageSize = Math.max(1, Math.floor((height - listTop - footerHeight) / rowHeight));
    const pageCount = Math.max(1, Math.ceil(items.length / this.pageSize));
    this.page = Math.min(this.page, pageCount - 1);
    const start = this.page * this.pageSize;
    items.slice(start, start + this.pageSize).forEach((item, index) => {
      const row = document.createElementNS(svgNamespace, "g");
      row.setAttribute("data-slicer-index", String(start + index));
      row.setAttribute("role", "checkbox");
      row.setAttribute("aria-checked", String(selected.has(item.key)));
      row.setAttribute("tabindex", "0");
      row.style.cursor = "pointer";

      const y = listTop + index * rowHeight;
      const checkbox = document.createElementNS(svgNamespace, "rect");
      checkbox.setAttribute("x", "10");
      checkbox.setAttribute("y", String(y));
      checkbox.setAttribute("width", "16");
      checkbox.setAttribute("height", "16");
      checkbox.setAttribute("rx", "2");
      checkbox.setAttribute("fill", selected.has(item.key) ? "#0078d4" : "white");
      checkbox.setAttribute("stroke", selected.has(item.key) ? "#0078d4" : "#8a8886");
      row.appendChild(checkbox);

      if (selected.has(item.key)) {
        const checkmark = document.createElementNS(svgNamespace, "path");
        checkmark.setAttribute("d", `M13 ${y + 8} l3 3 l6 -7`);
        checkmark.setAttribute("fill", "none");
        checkmark.setAttribute("stroke", "white");
        checkmark.setAttribute("stroke-width", "2");
        row.appendChild(checkmark);
      }

      const label = document.createElementNS(svgNamespace, "text");
      label.setAttribute("x", "34");
      label.setAttribute("y", String(y + 13));
      label.setAttribute("font-size", "12");
      label.setAttribute("fill", "#252423");
      label.textContent = item.label;
      row.appendChild(label);
      group.appendChild(row);
    });

    if (pageCount > 1) {
      const footerY = Math.max(listTop + this.pageSize * rowHeight + 12, height - 8);
      this.renderPageButton(group, "Anterior", Math.max(10, width / 2 - 90), footerY, this.page > 0, -1);
      const status = document.createElementNS(svgNamespace, "text");
      status.setAttribute("x", String(width / 2));
      status.setAttribute("y", String(footerY));
      status.setAttribute("text-anchor", "middle");
      status.setAttribute("font-size", "10");
      status.setAttribute("fill", "#605e5c");
      status.textContent = `${this.page + 1} / ${pageCount}`;
      group.appendChild(status);
      this.renderPageButton(
        group, "Próxima", Math.min(width - 62, width / 2 + 40), footerY,
        this.page < pageCount - 1, 1
      );
    }
  }

  private renderPageButton(
    group: SVGGElement,
    textValue: string,
    x: number,
    y: number,
    enabled: boolean,
    direction: number
  ): void {
    const button = document.createElementNS(svgNamespace, "g");
    button.setAttribute("data-slicer-page", String(direction));
    button.setAttribute("role", "button");
    button.setAttribute("tabindex", enabled ? "0" : "-1");
    button.setAttribute("aria-disabled", String(!enabled));
    button.setAttribute("opacity", enabled ? "1" : "0.45");
    button.style.cursor = enabled ? "pointer" : "default";
    const label = document.createElementNS(svgNamespace, "text");
    label.setAttribute("x", String(x));
    label.setAttribute("y", String(y));
    label.setAttribute("font-size", "10");
    label.setAttribute("fill", "#0078d4");
    label.textContent = textValue;
    button.appendChild(label);
    group.appendChild(button);
  }
}
