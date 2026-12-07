// Source: https://hextaui.com/docs/pagination | License: MIT (preetsuthar17/HextaUI)
// Ported: scoped --hextaui-pagination-hairline / --hextaui-pagination-focus-ring / shake keyframes in hextaui-pagination.css, wired @/lib/utils and @/ui/button, added VariantTabs for default, middle-range dual ellipsis, and compact mode.
"use client";

import * as React from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Pagination } from "./pagination";
import "./hextaui-pagination.css";

const VARIANTS = [
  { key: "default", label: "默认 (25 页)" },
  { key: "dual", label: "双省略号 (120 页)" },
  { key: "compact", label: "紧凑模式" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function HextaPaginationDemo() {
  const [variant, setVariant] = React.useState<Variant>("default");
  const [pageDefault, setPageDefault] = React.useState(1);
  const [pageDual, setPageDual] = React.useState(42);
  const [pageCompact, setPageCompact] = React.useState(6);

  const perPage = 10;
  const totalDefault = 248;
  const countDefault = Math.ceil(totalDefault / perPage);

  const page =
    variant === "default"
      ? pageDefault
      : variant === "dual"
        ? pageDual
        : pageCompact;
  const count = variant === "dual" ? 120 : countDefault;
  const total = variant === "dual" ? 1200 : totalDefault;
  const onPageChange =
    variant === "default"
      ? setPageDefault
      : variant === "dual"
        ? setPageDual
        : setPageCompact;

  const first = (page - 1) * perPage + 1;
  const last = Math.min(page * perPage, total);

  return (
    <div className="hextaui-pagination-scope mx-auto flex w-full max-w-[560px] flex-col items-center gap-6">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="flex w-full flex-col items-center gap-4 rounded-xl border bg-background px-4 py-6 shadow-xs">
        <Pagination
          key={variant}
          page={page}
          count={count}
          compact={variant === "compact" ? true : "auto"}
          onPageChange={onPageChange}
        />
        <p className="text-sm text-muted-foreground tabular-nums">
          Showing {first}–{last} of {total} results
        </p>
        <p className="text-xs text-muted-foreground/80">
          {variant === "compact"
            ? "点击「Page X of Y」可直接输入页码回车跳转，输入越界值会抖动提示。"
            : "点击「…」可直接输入页码跳转；翻页时固定槽位不抖动，高亮块平滑滑动。"}
        </p>
      </div>
    </div>
  );
}
