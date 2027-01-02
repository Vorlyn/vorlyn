import {
  Alert as DefaultAlert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import type { AlertProps } from "./alert.type";
import { RenderIcon } from "@/components/shared/icon";
import { cn } from "@vorlyn/utils";

const IMAGE_ICON_CLASS_NAME = "size-4 max-w-none shrink-0 object-contain";

const ICON_LAYOUT_CLASS_NAME = cn(
  "items-start gap-y-0 has-[>:not(:last-child)]:grid-cols-[auto_1fr] has-[>:not(:last-child)]:gap-x-2",
  "*:not-last:row-span-2 *:not-last:translate-y-0.5 [&>:not(:last-child)_svg:not([class*='size-'])]:size-4",
);

export const Alert = ({
  icon,
  title,
  description,
  className,
  variant = "default",
  action,
}: AlertProps) => {
  const hasAction = action != null && action !== false && action !== "";
  return (
    <DefaultAlert
      variant={variant}
      className={cn(
        ICON_LAYOUT_CLASS_NAME,
        "has-data-[slot=alert-action]:pe-2",
        className,
      )}
    >
      {icon ? (
        <RenderIcon
          src={icon}
          className={
            typeof icon === "string" ? IMAGE_ICON_CLASS_NAME : undefined
          }
        />
      ) : null}
      <div className="row-span-2 flex min-w-0 flex-wrap items-start gap-2">
        <div className="flex min-w-0 grow basis-40 flex-col gap-0.5">
          <AlertTitle>{title}</AlertTitle>
          {description && (
            <AlertDescription
              className={
                variant === "destructive" ? "text-destructive/90" : undefined
              }
            >
              {description}
            </AlertDescription>
          )}
        </div>
        {hasAction && (
          <AlertAction className="static">{action}</AlertAction>
        )}
      </div>
    </DefaultAlert>
  );
};
