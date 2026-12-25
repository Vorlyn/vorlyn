import {
  Dialog as DefaultDialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { DialogProps } from "./dialog.types";
import { cn } from "@vorlyn/utils";
import { Button } from "@/components/shared/button";
import { FormActionsContext } from "@/lib/form-actions-context";
import { useId, useMemo, useState } from "react";

export const Dialog = ({
  trigger,
  title,
  description,
  cancel,
  confirm,
  children,
  className,
  headerClassName,
  bodyClassName,
  contentClassName,
  footerClassName,
  showCloseButton,
  open,
  onOpenChange,
}: DialogProps) => {
  const hasFooter = cancel !== undefined || confirm !== undefined;
  const formId = useId();
  const [isSubmitting, setSubmitting] = useState<boolean>(false);
  const actionsValue = useMemo(() => ({ formId, setSubmitting }), [formId]);
  return (
    <DefaultDialog open={open} onOpenChange={onOpenChange}>
      <FormActionsContext value={actionsValue}>
        {trigger && <DialogTrigger render={trigger} />}
        <DialogContent
          className={cn(
            "flex max-h-[90vh] min-w-full md:min-w-2xl flex-col gap-0 overflow-hidden p-0",
            className,
          )}
          showCloseButton={showCloseButton}
        >
          <DialogHeader className={cn("shrink-0 px-4 pt-4", headerClassName)}>
            {title && <DialogTitle>{title}</DialogTitle>}
            {description && (
              <DialogDescription>{description}</DialogDescription>
            )}
          </DialogHeader>
          <div
            className={cn("min-h-0 flex-1 overflow-y-auto px-4", bodyClassName)}
          >
            <div className={cn("py-4", contentClassName)}>{children}</div>
          </div>
          {hasFooter && (
            <DialogFooter className={cn("mx-0 mb-0 shrink-0", footerClassName)}>
              <DialogClose
                render={
                  <Button
                    {...cancel}
                    label={cancel?.label ?? "Cancel"}
                    variant="outline"
                    disabled={cancel?.disabled ?? isSubmitting}
                  />
                }
              />
              {confirm && (
                <Button
                  variant="default"
                  type="submit"
                  form={formId}
                  {...confirm}
                  isLoading={confirm?.isLoading ?? isSubmitting}
                />
              )}
            </DialogFooter>
          )}
        </DialogContent>
      </FormActionsContext>
    </DefaultDialog>
  );
};
