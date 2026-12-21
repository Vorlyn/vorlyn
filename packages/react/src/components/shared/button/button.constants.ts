import type { ButtonProps } from "./button.types";

// Same sizes that ui/button gives to svg icons.
export const imageIconSizes: Record<
  NonNullable<ButtonProps["size"]>,
  string
> = {
  default: "size-4",
  xs: "size-3",
  sm: "size-3.5",
  lg: "size-4",
  icon: "size-4",
  "icon-xs": "size-3",
  "icon-sm": "size-4",
  "icon-lg": "size-4",
};
