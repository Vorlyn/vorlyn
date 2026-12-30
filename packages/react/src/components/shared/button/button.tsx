import { RenderIcon } from "@/components/shared/icon";
import { Button as DefaultButton } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { ButtonProps } from "./button.types";
import { cn } from "@vorlyn/utils";
import { iconSizes } from "./button.constants";

export const Button = ({
  label,
  leftIcon,
  rightIcon,
  leftIconAlt,
  rightIconAlt,
  ariaLabel,
  variant,
  isLoading,
  size,
  ref,
  labelClassName,
  leftIconClassName,
  rightIconClassName,
  endSlot,
  endSlotClassName,
  disabled,
  className,
  type,
  ...rest
}: ButtonProps) => {
  const isDisabled = Boolean(disabled) || Boolean(isLoading);
  const isLabel = label != null && label !== "";
  const hasEndSlot = endSlot != null && endSlot !== false && endSlot !== "";
  const iconSize = iconSizes[size ?? "default"];
  const imageIconClassName = cn("max-w-none shrink-0 object-contain", iconSize);
  const leftIconText =
    isLoading && typeof leftIcon === "string" ? leftIconAlt : undefined;
  const rightIconText =
    isLoading && typeof rightIcon === "string" ? rightIconAlt : undefined;
  return (
    <DefaultButton
      ref={ref}
      variant={variant}
      size={size}
      disabled={isDisabled}
      focusableWhenDisabled={isLoading}
      className={cn(
        "aria-busy:pointer-events-none aria-busy:opacity-50",
        "data-disabled:opacity-50 not-[button]:data-disabled:pointer-events-none",
        className,
      )}
      aria-busy={isLoading}
      aria-label={ariaLabel}
      type={type ?? "button"}
      {...rest}
    >
      {!isLoading && leftIcon && (
        <RenderIcon
          src={leftIcon}
          alt={leftIconAlt}
          className={cn(
            typeof leftIcon === "string" && imageIconClassName,
            leftIconClassName,
          )}
        />
      )}
      {isLoading && <Spinner aria-hidden="true" className={iconSize} />}
      {leftIconText && <span className="sr-only">{leftIconText}</span>}
      {isLabel && <span className={labelClassName}>{label}</span>}
      {!isLoading && rightIcon && (
        <RenderIcon
          src={rightIcon}
          alt={rightIconAlt}
          className={cn(
            typeof rightIcon === "string" && imageIconClassName,
            rightIconClassName,
          )}
        />
      )}
      {rightIconText && <span className="sr-only">{rightIconText}</span>}
      {hasEndSlot && <span className={endSlotClassName}>{endSlot}</span>}
    </DefaultButton>
  );
};
