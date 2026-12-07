// 来源：https://uipolish.com/r/alert.json 与 https://uipolish.com/r/tokens.json （MIT，cortez/uipolish）
// 移植改动：完整保留原作 Alert、TextMorph、AnimatedSize 与 SVG 路径变形 Icon 引擎；所有 --ui-* 变量收进 .uipolish-alert-banner-scope 并显式绑定 html.dark 让 light-dark() 随页面主题切换；所有 @property 与 @keyframes 加 uipolish-alert-banner 前缀防撞名；顶部用 VariantTabs 演示 reserve（先占位不推挤 + 标题逐字变形）、expand（点按展开）和四种语气。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Alert, type AlertTone } from "./alert";
import "./tokens.css";

const MODES = [
  { key: "reserve", label: "先占位到达 (reserve)" },
  { key: "expand", label: "点按展开 (expand)" },
  { key: "tones", label: "四种语气" },
] as const;

type Mode = (typeof MODES)[number]["key"];

const RESERVE_STATES: {
  tone: AlertTone;
  label: string;
  title: string;
  body: string;
  action?: string;
}[] = [
  {
    tone: "info",
    label: "Info",
    title: "Checking workspace quota",
    body: "Verifying active seats and API key limits for this environment.",
  },
  {
    tone: "warning",
    label: "Warning",
    title: "Approaching monthly limit",
    body: "You have used 91% of your included requests. Add a spend cap or upgrade to avoid throttling.",
    action: "Manage plan",
  },
  {
    tone: "error",
    label: "Error",
    title: "Deployment check failed",
    body: "Missing STRIPE_WEBHOOK_SECRET in production environment variables.",
    action: "Retry check",
  },
  {
    tone: "success",
    label: "Success",
    title: "Deployment check passed",
    body: "All environment variables and health checks are verified.",
  },
];

function ActionChip({
  children,
  onClick,
  primary,
}: {
  children: string;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        primary
          ? "inline-flex h-7 cursor-pointer items-center rounded-full bg-neutral-900 px-3 text-xs font-medium text-white transition-colors hover:bg-neutral-700 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300"
          : "inline-flex h-7 cursor-pointer items-center rounded-full border border-neutral-300 bg-white px-3 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
      }
    >
      {children}
    </button>
  );
}

function ReserveDemo() {
  const [open, setOpen] = useState(true);
  const [step, setStep] = useState(0);
  const current = RESERVE_STATES[step];

  return (
    <div className="flex w-full max-w-lg flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex flex-wrap items-center gap-1.5">
        <ActionChip primary onClick={() => setOpen((o) => !o)}>
          {open ? "Hide (keep space)" : "Arrive (no shift)"}
        </ActionChip>
        {RESERVE_STATES.map((s, idx) => (
          <ActionChip
            key={s.tone}
            onClick={() => {
              setStep(idx);
              setOpen(true);
            }}
          >
            {s.label}
          </ActionChip>
        ))}
      </div>

      <Alert
        arrive="reserve"
        open={open}
        tone={current.tone}
        title={current.title}
        actions={
          current.action ? (
            <ActionChip
              onClick={() => setStep((s) => (s + 1) % RESERVE_STATES.length)}
            >
              {current.action}
            </ActionChip>
          ) : undefined
        }
        onDismiss={() => setOpen(false)}
      >
        {current.body}
      </Alert>

      <div className="rounded-xl border border-neutral-200/80 bg-neutral-50 px-3.5 py-2.5 text-xs text-neutral-500 dark:border-neutral-800 dark:bg-neutral-950/60 dark:text-neutral-400">
        Content below stays fixed in place — toggling{" "}
        <code className="font-mono text-neutral-700 dark:text-neutral-200">
          arrive=&quot;reserve&quot;
        </code>{" "}
        causes zero layout shift, while switching tones morphs the title and
        icon in place.
      </div>
    </div>
  );
}

function ExpandDemo() {
  const [open, setOpen] = useState(false);
  const [tone, setTone] = useState<AlertTone>("error");

  const trigger = (nextTone: AlertTone) => {
    setTone(nextTone);
    setOpen(true);
  };

  return (
    <div className="flex w-full max-w-lg flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex flex-wrap items-center gap-2">
        <ActionChip primary onClick={() => trigger("error")}>
          Simulate submit error
        </ActionChip>
        <ActionChip onClick={() => trigger("success")}>
          Simulate saved
        </ActionChip>
        {open && (
          <ActionChip onClick={() => setOpen(false)}>Collapse</ActionChip>
        )}
      </div>

      <Alert
        arrive="expand"
        open={open}
        tone={tone}
        title={
          tone === "error"
            ? "Could not save webhook"
            : "Webhook endpoint saved"
        }
        actions={
          tone === "error" ? (
            <ActionChip onClick={() => setTone("success")}>
              Retry now
            </ActionChip>
          ) : undefined
        }
        onDismiss={() => setOpen(false)}
      >
        {tone === "error"
          ? "The endpoint returned HTTP 503. Check that your server accepts POST requests."
          : "Events will now be delivered to https://api.northwind.dev/hooks."}
      </Alert>

      <div className="rounded-xl border border-neutral-200/80 bg-neutral-50 px-3.5 py-2.5 text-xs text-neutral-500 dark:border-neutral-800 dark:bg-neutral-950/60 dark:text-neutral-400">
        With{" "}
        <code className="font-mono text-neutral-700 dark:text-neutral-200">
          arrive=&quot;expand&quot;
        </code>
        , the alert takes zero space until triggered by your press, then opens
        with a blur/scale reveal and soft bottom mask.
      </div>
    </div>
  );
}

function TonesDemo() {
  const [dismissed, setDismissed] = useState<Record<string, boolean>>({});
  const anyDismissed = Object.values(dismissed).some(Boolean);

  return (
    <div className="flex w-full max-w-lg flex-col gap-2.5">
      {anyDismissed && (
        <div className="flex justify-end">
          <ActionChip onClick={() => setDismissed({})}>Restore all</ActionChip>
        </div>
      )}
      {!dismissed.info && (
        <Alert
          tone="info"
          title="Scheduled sync at 04:00 UTC"
          onDismiss={() => setDismissed((d) => ({ ...d, info: true }))}
        >
          Read access remains available while indexes rebuild.
        </Alert>
      )}
      {!dismissed.success && (
        <Alert
          tone="success"
          title="Billing address updated"
          onDismiss={() => setDismissed((d) => ({ ...d, success: true }))}
        >
          Future invoices will include your updated VAT number.
        </Alert>
      )}
      {!dismissed.warning && (
        <Alert
          tone="warning"
          title="Trial ends in 3 days"
          onDismiss={() => setDismissed((d) => ({ ...d, warning: true }))}
        >
          Add a payment method to keep background jobs running.
        </Alert>
      )}
      {!dismissed.error && (
        <Alert
          tone="error"
          title="OAuth token expired"
          onDismiss={() => setDismissed((d) => ({ ...d, error: true }))}
        >
          Reconnect your GitHub integration to resume deploy previews.
        </Alert>
      )}
    </div>
  );
}

export default function UiPolishAlertBannerDemo() {
  const [mode, setMode] = useState<Mode>("reserve");

  return (
    <div className="uipolish-alert-banner-scope flex w-full flex-col items-center gap-4">
      <VariantTabs items={MODES} value={mode} onChange={setMode} />
      {mode === "reserve" && <ReserveDemo />}
      {mode === "expand" && <ExpandDemo />}
      {mode === "tones" && <TonesDemo />}
    </div>
  );
}
