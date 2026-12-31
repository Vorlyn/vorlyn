import type { MouseEvent } from "react";
import { INTERACTIVE_SELECTOR } from "./input.constants";

export const focusInput = (event: MouseEvent<HTMLSpanElement>) => {
  const icon = event.currentTarget;
  const target = event.target as Element;
  if (!icon.contains(target) || target.closest(INTERACTIVE_SELECTOR)) return;
  icon.parentElement?.querySelector<HTMLInputElement>(":scope > input")?.focus();
};
