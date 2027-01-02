import { cn } from "@vorlyn/utils";

export const IMAGE_ICON_CLASS_NAME = "size-4 max-w-none shrink-0 object-contain";

export const ICON_LAYOUT_CLASS_NAME = cn(
  "items-start gap-y-0 has-[>:not(:last-child)]:grid-cols-[auto_1fr] has-[>:not(:last-child)]:gap-x-2",
  "*:not-last:row-span-2 *:not-last:translate-y-0.5 [&>:not(:last-child)_svg:not([class*='size-'])]:size-4",
);
