// 来源: https://ecomcn.vercel.app/r/product-gallery.json | 许可: MIT (its-Inbarajan/ecomcn)
// 移植改动: 完整保留 ProductGallery 原语（桌面侧栏/移动底栏缩略图联动、滑动激活边框、鼠标追踪 2x 放大、点击 clip-path 全屏灯箱、加载态与无图空态）；Carousel 原语就地内置，商品图采用内联离线 SVG 视觉素材，并用 VariantTabs 切换画廊/无缩放/加载态/空态与双配色图集
"use client";

import * as React from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { COGNAC_IMAGES, OBSIDIAN_IMAGES } from "./artwork";
import { ProductGallery } from "./product-gallery";

type Variant = "default" | "no-zoom" | "loading" | "empty";
type Colorway = "obsidian" | "cognac";

const VARIANTS: { key: Variant; label: string }[] = [
  { key: "default", label: "完整画廊" },
  { key: "no-zoom", label: "禁用悬停放大" },
  { key: "loading", label: "加载骨架态" },
  { key: "empty", label: "无图空态" },
];

export default function EcomcnProductGalleryDemo() {
  const [variant, setVariant] = React.useState<Variant>("default");
  const [colorway, setColorway] = React.useState<Colorway>("obsidian");

  const images =
    variant === "empty"
      ? []
      : colorway === "obsidian"
        ? OBSIDIAN_IMAGES
        : COGNAC_IMAGES;

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        {(variant === "default" || variant === "no-zoom") && (
          <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-background p-1 text-xs">
            <button
              type="button"
              onClick={() => setColorway("obsidian")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 transition-colors",
                colorway === "obsidian"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span className="size-2.5 rounded-full bg-zinc-900 ring-1 ring-white/40" />
              Obsidian
            </button>
            <button
              type="button"
              onClick={() => setColorway("cognac")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 transition-colors",
                colorway === "cognac"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span className="size-2.5 rounded-full bg-amber-800 ring-1 ring-white/40" />
              Cognac
            </button>
          </div>
        )}
      </div>

      <div className="w-full max-w-[460px] rounded-xl border bg-background p-3 shadow-xs">
        <ProductGallery
          images={images}
          label="Vester Chelsea Boot"
          zoom={variant !== "no-zoom"}
          loading={variant === "loading"}
          aspectRatio={4 / 5}
        />
      </div>
    </div>
  );
}
