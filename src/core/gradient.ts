import { GradientSettings } from "./types";

export function getGradientId(settings: GradientSettings, index: number): string {
  return `native-gradient-${settings.kind}-${index}`;
}

export function appendGradient(
  svg: SVGSVGElement,
  settings: GradientSettings,
  index: number
): string {
  const id = getGradientId(settings, index);
  let defs = svg.querySelector("defs");
  if (!defs) {
    defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
    svg.prepend(defs);
  }

  const tag = settings.kind === "radial" ? "radialGradient" : "linearGradient";
  const gradient = document.createElementNS("http://www.w3.org/2000/svg", tag);
  gradient.setAttribute("id", id);
  if (tag === "linearGradient") {
    const angle = (settings.angle * Math.PI) / 180;
    gradient.setAttribute("x1", `${50 - Math.cos(angle) * 50}%`);
    gradient.setAttribute("y1", `${50 - Math.sin(angle) * 50}%`);
    gradient.setAttribute("x2", `${50 + Math.cos(angle) * 50}%`);
    gradient.setAttribute("y2", `${50 + Math.sin(angle) * 50}%`);
  }
  gradient.innerHTML = [
    `<stop offset="0%" stop-color="${settings.startColor}" />`,
    `<stop offset="100%" stop-color="${settings.endColor}" />`
  ].join("");
  defs.appendChild(gradient);
  return `url(#${id})`;
}
