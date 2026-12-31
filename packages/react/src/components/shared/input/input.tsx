import { Input as DefaultInput } from "@/components/ui/input";
import { useId } from "react";
import type { InputProps } from "./input.types";
import { cn } from "@vorlyn/utils";
import { CircleAlert } from "lucide-react";
import { FieldLabel } from "@/components/shared/label/field-label";
import { Field, FieldDescription, FieldError } from "@/components/ui/field";
import { RenderIcon } from "@/components/shared/icon";
import { ICON_CLASS_NAME, IMAGE_ICON_CLASS_NAME } from "./input.constants";
import { focusInput } from "./input.utils";

export const Input = ({
  id,
  label,
  description,
  value,
  onChange,
  leftIcon,
  rightIcon,
  leftIconClassName,
  rightIconClassName,
  labelClassName,
  descriptionClassName,
  className,
  onClick,
  error,
  required,
  ref,
  disabled,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...rest
}: InputProps) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = error ? `${inputId}-error` : undefined;
  const descriptionId = description ? `${inputId}-description` : undefined;
  const describedBy =
    [ariaDescribedBy, descriptionId, errorId].filter(Boolean).join(" ") ||
    undefined;
  const invalid = ariaInvalid ?? !!error;
  const isInvalid = invalid !== false && invalid !== "false";
  return (
    <Field data-invalid={isInvalid} data-disabled={!!disabled}>
      {label && (
        <FieldLabel
          htmlFor={inputId}
          label={label}
          required={required}
          className={labelClassName}
        />
      )}
      <div className="relative">
        {leftIcon && (
          <span
            className={cn(ICON_CLASS_NAME, "start-3", leftIconClassName)}
            onClick={focusInput}
          >
            <RenderIcon
              src={leftIcon}
              className={
                typeof leftIcon === "string" ? IMAGE_ICON_CLASS_NAME : undefined
              }
            />
          </span>
        )}
        <DefaultInput
          id={inputId}
          ref={ref}
          value={value}
          onChange={onChange}
          onClick={onClick}
          disabled={disabled}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          aria-required={required}
          className={cn(
            "dark:scheme-dark",
            leftIcon && "ps-9",
            rightIcon && "pe-9",
            className,
          )}
          {...rest}
        />
        {rightIcon && (
          <span
            className={cn(ICON_CLASS_NAME, "end-3", rightIconClassName)}
            onClick={focusInput}
          >
            <RenderIcon
              src={rightIcon}
              className={
                typeof rightIcon === "string" ? IMAGE_ICON_CLASS_NAME : undefined
              }
            />
          </span>
        )}
      </div>
      {description && (
        <FieldDescription
          id={descriptionId}
          className={cn("text-xs mt-1!", descriptionClassName)}
        >
          {description}
        </FieldDescription>
      )}
      {error && (
        <FieldError
          id={errorId}
          className="flex items-center gap-1 error-message text-sm text-destructive"
        >
          <CircleAlert className="size-3 shrink-0" />
          {error}
        </FieldError>
      )}
    </Field>
  );
};
