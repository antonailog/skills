// 来源：https://eased.dev/r/alert.json 与 https://eased.dev/r/alert-demo.json （MIT，easedui/ui）
// 移植改动：把 Eased 全局 CSS 变量作用域化到 .eased-alert-banner-scope（跟随 html.dark 切换），将 @theme 工具类改写为 bg-(--eab-*) / border-(--eab-*) 形式以适配单文件构建；保留官方 Billing 演示（失败 → 重试转圈 → 成功原地交叉淡入 + 可关闭提示弹簧收起）并加 VariantTabs 供体验全部五种语气原地切换。

import { useEffect, useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Alert, type AlertTone } from "./alert";
import { Button } from "./button";
import "./eased-alert-banner.css";

type Payment = "failed" | "retrying" | "paid";

const VIEWS = [
  { key: "billing", label: "官方场景 (Billing)" },
  { key: "tones", label: "五种语气切换" },
] as const;

type View = (typeof VIEWS)[number]["key"];

const TONE_SAMPLES: Record<
  AlertTone,
  { label: string; title: string; body: string }
> = {
  neutral: {
    label: "Neutral",
    title: "Invoices go to billing@northwind.com",
    body: "Add a second address in Settings → Billing contacts.",
  },
  info: {
    label: "Info",
    title: "API v2 deprecation notice",
    body: "Endpoints on v1 will redirect to v2 starting Dec 1. No action needed for SDK users.",
  },
  success: {
    label: "Success",
    title: "Payment received",
    body: "Visa ending 4242 was charged $249.00. Your receipt is on its way.",
  },
  warning: {
    label: "Warning",
    title: "Card expires in 6 days",
    body: "Update it before Oct 24 to keep your Pro plan.",
  },
  danger: {
    label: "Danger",
    title: "Your October payment failed",
    body: "Visa ending 4242 was declined by the bank. We'll try again on Oct 21.",
  },
};

const TONE_KEYS: AlertTone[] = [
  "neutral",
  "info",
  "success",
  "warning",
  "danger",
];

function BillingDemo() {
  const [payment, setPayment] = useState<Payment>("failed");
  const [note, setNote] = useState(true);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const retry = () => {
    window.clearTimeout(timerRef.current);
    setPayment("retrying");
    timerRef.current = window.setTimeout(() => setPayment("paid"), 1200);
  };

  const reset = () => {
    window.clearTimeout(timerRef.current);
    setPayment("failed");
    setNote(true);
  };

  return (
    <div className="@container relative flex h-[420px] w-full max-w-[28rem] min-w-0 flex-col overflow-hidden rounded-(--eab-radius-panel) border border-(--eab-line-subtle) bg-(--eab-surface) eab-text-ui text-(--eab-text) [--pad:16px]">
      <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-(--eab-line-subtle) px-(--pad)">
        <div className="flex min-w-0 items-center gap-2 eab-text-ui font-medium text-(--eab-text)">
          <p className="truncate">Billing</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button size="sm" variant="ghost" edge="end" onClick={reset}>
            Reset
          </Button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-(--pad) py-4">
        <Alert
          tone={payment === "paid" ? "success" : "danger"}
          role={payment === "paid" ? "status" : "alert"}
          title={
            payment === "paid"
              ? "Payment received"
              : "Your October payment failed"
          }
          actions={
            payment !== "paid" && (
              <Button
                size="sm"
                loading={payment === "retrying"}
                onClick={retry}
              >
                Retry $249.00
              </Button>
            )
          }
        >
          {payment === "paid"
            ? "Visa ending 4242 was charged $249.00. Your receipt is on its way."
            : "Visa ending 4242 was declined by the bank. We'll try again on Oct 21."}
        </Alert>

        <Alert
          open={note}
          innerClassName="pt-3"
          tone="neutral"
          title="Invoices go to billing@northwind.com"
          onDismiss={() => setNote(false)}
        >
          Add a second address in Settings → Billing contacts.
        </Alert>

        <Alert
          tone="warning"
          role="none"
          className="mt-3"
          title="Card expires in 6 days"
        >
          Update it before Oct 24 to keep your Pro plan.
        </Alert>

        <dl className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-y-2 border-t border-(--eab-line-subtle) pt-3 eab-text-ui-sm">
          <dt className="text-(--eab-text-muted)">Plan</dt>
          <dd className="text-end text-(--eab-text)">Pro, 12 seats</dd>
          <dt className="text-(--eab-text-muted)">Next invoice</dt>
          <dd className="text-end text-(--eab-text) tabular-nums">
            Nov 1, $249.00
          </dd>
        </dl>
      </div>
    </div>
  );
}

function TonesDemo() {
  const [tone, setTone] = useState<AlertTone>("info");
  const [open, setOpen] = useState(true);
  const sample = TONE_SAMPLES[tone];

  return (
    <div className="flex w-full max-w-[28rem] flex-col gap-4 rounded-(--eab-radius-panel) border border-(--eab-line-subtle) bg-(--eab-surface) p-4 eab-text-ui text-(--eab-text)">
      <div className="flex flex-wrap items-center gap-1.5">
        {TONE_KEYS.map((t) => (
          <Button
            key={t}
            size="sm"
            variant={tone === t ? "primary" : "secondary"}
            onClick={() => {
              setTone(t);
              setOpen(true);
            }}
          >
            {TONE_SAMPLES[t].label}
          </Button>
        ))}
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? "Collapse" : "Expand"}
        </Button>
      </div>

      <div>
        <Alert
          open={open}
          tone={tone}
          title={sample.title}
          onDismiss={() => setOpen(false)}
        >
          {sample.body}
        </Alert>
        <p className="mt-3 border-t border-(--eab-line-subtle) pt-3 eab-text-ui-sm text-(--eab-text-muted)">
          Surrounding content glides smoothly with the alert&apos;s AutoHeight
          spring as it opens, collapses, or changes height.
        </p>
      </div>
    </div>
  );
}

export default function EasedAlertBannerDemo() {
  const [view, setView] = useState<View>("billing");

  return (
    <div className="eased-alert-banner-scope flex w-full flex-col items-center gap-4">
      <VariantTabs items={VIEWS} value={view} onChange={setView} />
      {view === "billing" ? <BillingDemo /> : <TonesDemo />}
    </div>
  );
}
