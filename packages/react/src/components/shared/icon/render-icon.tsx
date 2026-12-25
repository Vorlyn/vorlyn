import { cloneElement, Fragment, isValidElement } from "react";
import { cn } from "@vorlyn/utils";
import { Image } from "@/components/shared/image";
import type { RenderIconProps } from "./render-icon.types";

export const RenderIcon = ({
  src,
  alt = "",
  width = 24,
  height = 24,
  className,
}: RenderIconProps) => {
  if (!src) return null;
  if (typeof src === "string") {
    return (
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={className}
      />
    );
  }
  if (
    className &&
    isValidElement<{ className?: string }>(src) &&
    src.type !== Fragment
  ) {
    return cloneElement(src, {
      className: cn(src.props.className, className),
    });
  }
  return <>{src}</>;
};
