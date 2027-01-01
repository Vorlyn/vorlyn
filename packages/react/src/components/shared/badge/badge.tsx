import { Badge as DefaultBadge } from "@/components/ui/badge";
import type { BadgeProps } from "./badge.types";
import { Spinner } from "@/components/ui/spinner";
import { RenderIcon } from "@/components/shared/icon";

const IMAGE_ICON_CLASS_NAME = "size-3 max-w-none shrink-0 object-contain";

export const Badge = ({
  label,
  variant,
  className,
  leftIcon,
  rightIcon,
  renderLink,
  isLoading,
  ...rest
}: BadgeProps) => {
  if (!label?.trim()) return null;
  return (
    <DefaultBadge
      render={variant === "link" ? renderLink : undefined}
      variant={variant}
      className={className}
      {...rest}
    >
      {isLoading ? (
        <Spinner data-icon="inline-start" />
      ) : (
        leftIcon && (
          <RenderIcon
            src={leftIcon}
            className={
              typeof leftIcon === "string" ? IMAGE_ICON_CLASS_NAME : undefined
            }
          />
        )
      )}
      {label}
      {rightIcon && (
        <RenderIcon
          src={rightIcon}
          className={
            typeof rightIcon === "string" ? IMAGE_ICON_CLASS_NAME : undefined
          }
        />
      )}
    </DefaultBadge>
  );
};
