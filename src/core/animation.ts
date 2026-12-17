import { AnimationSettings } from "./types";

export function easing(name: AnimationSettings["mode"]): string {
  switch (name) {
    case "expand": return "cubic-bezier(.2,.8,.2,1)";
    case "sequential": return "cubic-bezier(.4,0,.2,1)";
    case "slide": return "cubic-bezier(.25,.46,.45,.94)";
    default: return "cubic-bezier(.25,.1,.25,1)";
  }
}

export function transitionStyle(
  settings: AnimationSettings,
  index: number
): string {
  if (!settings.enabled) return "";
  return `transition: all ${settings.duration}ms ${easing(settings.mode)} ${settings.delay + index * settings.stagger}ms;`;
}
