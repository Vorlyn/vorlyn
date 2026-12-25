import { cn } from "@vorlyn/utils";
import { Button } from "@/components/shared/button";
import type { ButtonModeProps } from "../kbd.types";
import { Kbd, KbdGroup } from "@/components/ui/kbd";

export const ButtonKbd = ({
  label,
  keys,
  onClick,
  buttonProps,
  kbdClassName,
  wrapperClassName,
}: ButtonModeProps) => {
  return (
    <Button
      label={label}
      onClick={onClick}
      className={cn("gap-2", wrapperClassName)}
      endSlot={
        <KbdGroup className={kbdClassName}>
          {keys.map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
        </KbdGroup>
      }
      {...buttonProps}
    />
  );
};
