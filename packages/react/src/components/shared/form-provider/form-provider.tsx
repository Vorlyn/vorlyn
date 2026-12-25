import type {
  FormFieldWrapperProps,
  FormProviderProps,
} from "./form-provider.types";
import {
  FormProvider as HookFormProvider,
  Controller,
  useFormContext,
  useFormState,
  type FieldValues,
} from "react-hook-form";
import { Field, FieldDescription, FieldError } from "@/components/ui/field";
import { cn } from "@vorlyn/utils";
import { FieldLabel } from "@/components/shared/label/field-label";
import { useFormActions } from "@/lib/form-actions-context";
import { useEffect } from "react";

export const FormProvider = <T extends FieldValues>({
  id,
  loading,
  onSubmit,
  form,
  children,
  className,
}: FormProviderProps<T>) => {
  const actions = useFormActions();
  const setActionsSubmitting = actions?.setSubmitting;
  const { isSubmitting } = useFormState({ control: form.control });
  const submitting = loading ?? isSubmitting;

  useEffect(() => {
    setActionsSubmitting?.(submitting);
    return () => setActionsSubmitting?.(false);
  }, [submitting, setActionsSubmitting]);

  return (
    <HookFormProvider {...form}>
      <form
        id={id ?? actions?.formId}
        onSubmit={(e) => {
          e.stopPropagation();
          if(submitting){
            e.preventDefault();
            return;
          }
          void form.handleSubmit(onSubmit)(e)
        }}
        className={className}
        noValidate
      >
        {children}
      </form>
    </HookFormProvider>
  );
};

export const FormFieldWrapper = <T extends FieldValues>({
  name,
  label,
  description,
  required,
  className,
  children,
}: FormFieldWrapperProps<T>) => {
  const { control } = useFormContext<T>();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field
          data-invalid={fieldState.invalid}
          className={cn("w-full", className)}
        >
          {label && <FieldLabel label={label} required={required} />}
          {children(
            { ...field, "aria-invalid": fieldState.invalid },
            fieldState.invalid,
          )}
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
};
