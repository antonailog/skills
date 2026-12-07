// 来源：https://ecomcn.vercel.app/blocks/order-confirmation (MIT，its-Inbarajan/ecomcn · order-confirmation)
// 移植说明：完整保留组合式 OrderConfirmation 原作（SVG 颗粒顶带、Motion 路径自绘对勾、UTC/本地时区水合安全格式、链接复制交叉淡入与骨架屏）；使用内联 SVG 商品缩略图免外链图片依赖，适配进 1500x560 迷你应用框，顶部提供收据/骨架/黑白打印预览切换与重放对勾按钮。

import * as React from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { OrderConfirmation, type OrderConfirmationData } from "./order-confirmation";

function DerbyShoeThumb() {
  return (
    <svg viewBox="0 0 64 64" className="size-full" aria-hidden="true">
      <rect width="64" height="64" className="fill-stone-200 dark:fill-stone-800" />
      <path
        d="M12 40c4-1 9-4 13-11 2-3 4-4 7-3 5 2 9 7 15 9 4 1.3 6 3.5 5 6.5-.5 1.8-2.2 2.5-5 2.5H15c-3 0-4.2-1.5-3-4Z"
        className="fill-amber-800/85 dark:fill-amber-600/80"
      />
      <path
        d="M12 43h40v2.5H12z"
        className="fill-stone-700 dark:fill-stone-400"
      />
      <path
        d="M27 29.5c1.5 1.2 3.2 2.2 5 2.8"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        className="text-stone-100/80"
      />
    </svg>
  );
}

function MerinoSocksThumb() {
  return (
    <svg viewBox="0 0 64 64" className="size-full" aria-hidden="true">
      <rect width="64" height="64" className="fill-stone-200 dark:fill-stone-800" />
      <path
        d="M24 14h11v21l8 6c2 1.5 2 4.8-.3 6.2-2 1.2-5 1.1-7.4-.3L24 40V14Z"
        className="fill-stone-500/80 dark:fill-stone-400/80"
      />
      <path
        d="M24 18h11M24 21h11"
        stroke="currentColor"
        strokeWidth="1.5"
        className="text-stone-200 dark:text-stone-800"
      />
    </svg>
  );
}

const DEMO_ORDER: OrderConfirmationData = {
  number: "ATL-77760",
  placedAt: "2026-10-19T14:32:00Z",
  email: "ada@atelier.example",
  lines: [
    {
      id: "line-1",
      name: "Goodyear-Welted Derby Shoe",
      variant: "Tan · EU 42",
      quantity: 1,
      unitPrice: 285,
      image: <DerbyShoeThumb />,
    },
    {
      id: "line-2",
      name: "Ribbed Merino Crew Socks",
      variant: "Oatmeal · M/L",
      quantity: 2,
      unitPrice: 24,
      image: <MerinoSocksThumb />,
    },
  ],
  totals: {
    subtotal: 333,
    discount: 30,
    shipping: 0,
    tax: 24.24,
    total: 327.24,
  },
  shipTo: [
    "Ada Lovelace",
    "12 St James's Square",
    "London SW1Y 4LB",
    "United Kingdom",
  ],
  delivery: {
    label: "Express",
    from: "2026-10-21",
    to: "2026-10-23",
  },
  payment: "Visa ending 4242",
};

const PERMALINK = "https://atelier.example/orders/ATL-77760?t=k9f2m8q4v1";

const VIEW_MODES = [
  { key: "receipt", label: "下单确认页" },
  { key: "loading", label: "骨架加载态" },
  { key: "print", label: "黑白打印视图" },
] as const;

type ViewMode = (typeof VIEW_MODES)[number]["key"];

export default function EcomcnOrderConfirmationDemo() {
  const [mode, setMode] = React.useState<ViewMode>("receipt");
  const [replayKey, setReplayKey] = React.useState(0);
  const [actionNotice, setActionNotice] = React.useState<string | null>(null);

  const triggerAction = (label: string) => {
    setActionNotice(label);
    window.setTimeout(() => setActionNotice(null), 2200);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VIEW_MODES}
          value={mode}
          onChange={(next) => {
            setMode(next);
            if (next === "receipt") {
              setReplayKey((k) => k + 1);
            }
          }}
          ariaLabel="收据视图模式"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 cursor-pointer gap-1.5 text-xs"
          onClick={() => {
            setMode("receipt");
            setReplayKey((k) => k + 1);
          }}
        >
          <RotateCcw className="size-3.5" />
          重放自绘对勾
        </Button>
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground">
        <div className="h-full w-full overflow-y-auto px-5 py-7 sm:px-10 sm:py-9">
          <div className="mx-auto max-w-4xl">
            <OrderConfirmation
              key={replayKey}
              order={DEMO_ORDER}
              title="Thank you, Ada."
              permalink={PERMALINK}
              loading={mode === "loading"}
              printPreview={mode === "print"}
              actions={
                <>
                  <Button
                    type="button"
                    className="cursor-pointer"
                    onClick={() => triggerAction("已返回商店首页（演示反馈）")}
                  >
                    Continue shopping
                  </Button>
                  {actionNotice ? (
                    <span className="text-muted-foreground text-xs">{actionNotice}</span>
                  ) : null}
                </>
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}
