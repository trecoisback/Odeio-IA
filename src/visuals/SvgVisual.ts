import { DataPoint, VisualSettings } from "../core/types";
import { transitionStyle } from "../core/animation";

export abstract class SvgVisual {
  private nodeCache = new Map<string, SVGElement>();
  private usedNodes = new Set<string>();
  private settings?: VisualSettings;

  protected abstract draw(
    svg: SVGSVGElement,
    points: DataPoint[],
    settings: VisualSettings,
    width: number,
    height: number
  ): void;

  public render(
    svg: SVGSVGElement,
    points: DataPoint[],
    settings: VisualSettings,
    width: number,
    height: number
  ): void {
    this.settings = settings;
    this.nodeCache = new Map(
      Array.from(svg.querySelectorAll<SVGElement>("[data-node-key]"))
        .map(node => [node.getAttribute("data-node-key") as string, node])
    );
    this.usedNodes = new Set();
    this.draw(svg, points, settings, width, height);
    this.removeExitedNodes();
  }

  protected getNode<T extends SVGElement>(
    svg: SVGSVGElement,
    tagName: string,
    key: string,
    animationIndex = 0
  ): T {
    let node = this.nodeCache.get(key);
    const isNew = !node || node.localName !== tagName;
    if (node && node.localName !== tagName) {
      node.remove();
      node = undefined;
    }
    if (!node) {
      node = document.createElementNS("http://www.w3.org/2000/svg", tagName);
      node.setAttribute("data-node-key", key);
      if (this.settings!.animation.enabled) node.setAttribute("opacity", "0");
      svg.appendChild(node);
      const current = node;
      requestAnimationFrame(() => {
        if (!current.isConnected) return;
        if (this.settings?.animation.enabled
          && (this.settings.animation.mode === "grow" || this.settings.animation.mode === "expand")) {
          current.setAttribute("transform", "scale(1)");
        }
        if (this.settings?.animation.enabled) current.setAttribute("opacity", "1");
      });
    } else {
      svg.appendChild(node);
    }

    node.removeAttribute("data-exit-token");
    if (!isNew) node.setAttribute("opacity", "1");
    node.setAttribute("style", transitionStyle(this.settings!.animation, animationIndex));
    if (isNew && this.settings!.animation.enabled
      && (this.settings!.animation.mode === "grow" || this.settings!.animation.mode === "expand")) {
      node.setAttribute("transform", "scale(0)");
      node.setAttribute("transform-origin", "center");
    }
    this.usedNodes.add(key);
    this.nodeCache.set(key, node);
    return node as T;
  }

  private removeExitedNodes(): void {
    for (const [key, node] of this.nodeCache) {
      if (this.usedNodes.has(key)) continue;
      if (!this.settings?.animation.enabled) {
        node.remove();
        continue;
      }
      node.setAttribute("style", transitionStyle(this.settings.animation, 0));
      node.setAttribute("opacity", "0");
      const exitToken = `${Date.now()}-${Math.random()}`;
      node.setAttribute("data-exit-token", exitToken);
      const wait = this.settings.animation.delay + this.settings.animation.duration;
      window.setTimeout(() => {
        if (!node.isConnected || node.getAttribute("data-exit-token") !== exitToken) return;
        node.remove();
      }, wait);
    }
  }
}
