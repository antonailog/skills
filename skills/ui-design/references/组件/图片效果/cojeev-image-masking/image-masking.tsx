// 来源：https://cojeev.com/ui/docs/image-masking/（https://cojeev.com/ui/r/image-masking.json），许可证：MIT（luv-jeri/cojeev-ui）
// 移植说明：完整保留原作 CSS mask 与 SVG clipPath 双模式渲染及 data-motion 悬停缩放状态，补充 still 属性以支持演示静止态。

"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { signatureShapePaths, type SignatureShapeName } from "./signature-shapes";
import { assignMotionRef, useMotionVisibility } from "./motion-visibility";
import "./image-masking.css";

export type ImageMaskingProps = Omit<React.ComponentProps<"figure">, "children"> & {
  src: string;
  alt: string;
  shape?: SignatureShapeName;
  method?: "mask" | "clip";
  caption?: React.ReactNode;
  fit?: "cover" | "contain";
  imagePosition?: string;
  still?: boolean;
};

export function ImageMasking({
  src,
  alt,
  shape = "clover-soft",
  method = "mask",
  caption,
  fit = "cover",
  imagePosition = "center",
  still = false,
  className,
  ref,
  ...props
}: ImageMaskingProps) {
  const host = React.useRef<HTMLElement>(null);
  const id = `cojeev-image-mask-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const { enabled, inView } = useMotionVisibility(host);
  const path = signatureShapePaths[shape];
  if (!path) throw new Error(`Unknown Cojeev image shape: ${shape}`);

  const mask = `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${path}" fill="black"/></svg>`,
  )}")`;

  const shapeStyle: React.CSSProperties =
    method === "mask"
      ? { maskImage: mask, WebkitMaskImage: mask }
      : { clipPath: `url(#${id})` };

  const hostRef = React.useCallback(
    (node: HTMLElement | null) => {
      host.current = node;
      return assignMotionRef(ref, node);
    },
    [ref],
  );

  return (
    <figure
      {...props}
      ref={hostRef}
      className={cn("cojeev-image-masking", className)}
      data-slot="image-masking"
      data-method={method}
      data-motion={!still && enabled && inView ? "on" : "off"}
    >
      {method === "clip" && (
        <svg width="0" height="0" aria-hidden="true" className="cojeev-image-masking__defs">
          <defs>
            <clipPath id={id} clipPathUnits="objectBoundingBox">
              <path transform="scale(.01)" d={path} />
            </clipPath>
          </defs>
        </svg>
      )}
      <div className="cojeev-image-masking__frame" style={shapeStyle}>
        <img
          src={src}
          alt={alt}
          className="cojeev-image-masking__image"
          style={{ objectFit: fit, objectPosition: imagePosition }}
        />
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
