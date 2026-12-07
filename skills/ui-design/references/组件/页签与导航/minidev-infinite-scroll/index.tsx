// Source: https://ui.minidev.pro/docs/infinite-scroll | License: MIT (amankaushik481/minidev-ui)
// Ported: mapped MiniDev semantic tokens (bg-surface/bg-sunken/text-fg*) to shadcn CSS tokens and provided an inline lucide Spinner; added VariantTabs for normal sentinel loading and simulated page failure with Retry recovery, plus a Reset button.
"use client";

import { useCallback, useRef, useState } from "react";
import { RotateCcwIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { InfiniteScroll } from "./infinite-scroll";

const VARIANTS = [
  { key: "normal", label: "正常滚动到底" },
  { key: "retry", label: "加载失败重试" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

interface OrderItem {
  id: number;
  title: string;
}

export default function MinidevInfiniteScrollDemo() {
  const [variant, setVariant] = useState<Variant>("normal");
  const [resetKey, setResetKey] = useState(0);
  const failedOnceRef = useRef(false);

  const handleVariantChange = (next: Variant) => {
    failedOnceRef.current = false;
    setVariant(next);
    setResetKey((k) => k + 1);
  };

  const handleReset = () => {
    failedOnceRef.current = false;
    setResetKey((k) => k + 1);
  };

  const normalLoader = useCallback(async (page: number) => {
    await new Promise((r) => setTimeout(r, 550));
    return {
      items: Array.from({ length: 8 }, (_, i): OrderItem => ({
        id: page * 8 + i + 1,
        title: `Order #${1040 + page * 8 + i}`,
      })),
      hasMore: page < 2,
    };
  }, []);

  const retryLoader = useCallback(async (page: number) => {
    await new Promise((r) => setTimeout(r, 450));
    if (page === 1 && !failedOnceRef.current) {
      failedOnceRef.current = true;
      throw new Error("Simulated network error");
    }
    const perPage = page === 0 ? 4 : 6;
    const base = page === 0 ? 0 : 4 + (page - 1) * 6;
    return {
      items: Array.from({ length: perPage }, (_, i): OrderItem => ({
        id: base + i + 1,
        title: `Order #${1040 + base + i}`,
      })),
      hasMore: page < 2,
    };
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-[420px] flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={handleVariantChange}
        />
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground shadow-xs transition-colors hover:bg-accent hover:text-foreground"
        >
          <RotateCcwIcon className="size-3.5" />
          重放
        </button>
      </div>

      <InfiniteScroll
        key={`${variant}-${resetKey}`}
        loadMore={variant === "retry" ? retryLoader : normalLoader}
        rootMargin={variant === "retry" ? "160px" : "20px"}
      />

      <p className="text-center text-xs text-muted-foreground">
        {variant === "normal"
          ? "向下滚动触发哨兵自动加载，或直接点击底部 Load more，共 3 页（24 条）。"
          : "第 2 页模拟请求失败，保留已加载项并显示 Retry，点击后恢复继续加载。"}
      </p>
    </div>
  );
}
