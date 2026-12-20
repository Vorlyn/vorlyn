import { RenderIcon } from "@/components/shared/icon";
import { Button as DefaultButton } from "../../ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { ButtonProps } from "./button.types";
import { cn } from "@vorlyn/utils";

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
  ...rest
}: ButtonProps) => {
  const isDisabled = Boolean(disabled) || Boolean(isLoading);
  const isLabel = label != null && label !== "";
  const typeofLabel = typeof label === "string" ? label : undefined;
  return (
    <DefaultButton
      ref={ref}
      variant={variant}
      size={size}
      disabled={isDisabled}
      focusableWhenDisabled={isLoading}
      className={cn(
        "aria-busy:pointer-events-none aria-busy:opacity-50",
        className,
      )}
      aria-busy={isLoading}
      aria-label={ariaLabel ?? typeofLabel}
      type={rest.type ?? "button"}
      {...rest}
    >
      {!isLoading && leftIcon && (
        <RenderIcon
          src={leftIcon}
          alt={leftIconAlt ?? typeofLabel}
          className={leftIconClassName}
        />
      )}
      {isLoading && <Spinner aria-hidden="true" />}
      {isLabel && <span className={labelClassName}>{label}</span>}
      {!isLoading && rightIcon && (
        <RenderIcon
          src={rightIcon}
          alt={rightIconAlt ?? typeofLabel}
          className={rightIconClassName}
        />
      )}
      {!isLoading && endSlot && (
        <span className={endSlotClassName}>{endSlot}</span>
      )}
    </DefaultButton>
  );
};
