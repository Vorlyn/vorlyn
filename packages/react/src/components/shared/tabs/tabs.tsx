import { useState } from "react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RenderIcon } from "@/components/shared/icon";
import { cn } from "@vorlyn/utils";
import type { TabsProps } from "./tabs.types";

type ValueChangeHandler = NonNullable<
  TabsPrimitive.Root.Props["onValueChange"]
>;

const IMAGE_ICON_CLASS_NAME = "size-4 max-w-none shrink-0 object-contain";

const TabsView = ({
  options,
  children,
  defaultValue,
  value,
  onValueChange,
  className,
  listClassName,
  lisWrapperClassName,
  contentClassName,
  variant = "default",
  orientation = "horizontal",
}: TabsProps) => {
  const isVertical = orientation === "vertical";
  const [internalValue, setInternalValue] = useState<string | undefined>(
    () => defaultValue ?? options.find((option) => !option.disabled)?.value,
  );

  const handleValueChange = (
    nextValue: string | null,
    eventDetails: Parameters<ValueChangeHandler>[1],
  ) => {
    const notify: ValueChangeHandler | undefined = onValueChange;
    notify?.(nextValue, eventDetails);
    if (!eventDetails.isCanceled) setInternalValue(nextValue ?? undefined);
  };

  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      value={value}
      onValueChange={handleValueChange}
      defaultValue={defaultValue}
      orientation={orientation}
      className={cn(
        "group/tabs flex min-w-0 gap-2 data-horizontal:flex-col",
        className,
      )}
    >
      <div
        className={cn(
          "overflow-x-auto overflow-y-hidden overscroll-x-contain",
          isVertical ? "w-auto max-w-full shrink-0" : "w-full",
          variant === "line" && !isVertical && "pb-px",
          lisWrapperClassName,
        )}
      >
        <TabsList
          variant={variant}
          className={cn(
            "w-max max-w-none justify-start flex-nowrap",
            listClassName,
          )}
        >
          {options.map((option) => (
            <TabsTrigger
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              className="shrink-0 flex-none"
            >
              <RenderIcon
                src={option.icon}
                className={
                  typeof option.icon === "string"
                    ? IMAGE_ICON_CLASS_NAME
                    : undefined
                }
              />
              {option.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      <TabsContent
        value={value ?? internalValue}
        className={contentClassName}
      >
        {children}
      </TabsContent>
    </TabsPrimitive.Root>
  );
};

export const Tabs = (props: TabsProps) => {
  if (!props.options?.length) return null;
  return <TabsView {...props} />;
};
