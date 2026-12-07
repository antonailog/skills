// 来源：https://eased.dev/components/radio-group（radio-group.json、radio-group-demo.json、eased-indicator.json、eased-tokens.json）｜许可证：MIT（easedui/ui）
// 移植说明：将 Eased 主题变量与弹簧曲线以 --eased-rg-* 前缀隔离到 eased-radio.css，不写 @theme；保留 Indicator 共享布局滑移边框（含圆角 ResizeObserver 校正）与 Delivery 结账联动表单，另增两列方案卡变体演示横向滑移。

import { useId, useState, type ReactNode } from "react";
import { SparklesIcon, UsersIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Radio, RadioCard, RadioCards, RadioGroup } from "./radio-group";
import "./eased-radio.css";

const VARIANTS = [
  { key: "checkout", label: "结账配送联动" },
  { key: "columns", label: "两列方案卡" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];
type Speed = "standard" | "express" | "overnight";
type DropOff = "door" | "hand";
type Plan = "pro" | "team";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const SPEEDS: {
  value: Speed;
  title: string;
  description: string;
  price: number;
}[] = [
  {
    value: "standard",
    title: "Standard",
    description: "Arrives Fri, Oct 23 – Tue, Oct 27",
    price: 0,
  },
  {
    value: "express",
    title: "Express",
    description: "Arrives Wed, Oct 21",
    price: 12,
  },
  {
    value: "overnight",
    title: "Overnight",
    description: "Tomorrow by 10am if you order in 2h 14m",
    price: 29,
  },
];

function DemoFrame({
  title,
  meta,
  children,
}: {
  title: string;
  meta?: string;
  children: ReactNode;
}) {
  return (
    <div
      className="flex w-full max-w-md flex-col overflow-hidden rounded-(--eased-rg-radius-panel) bg-(--eased-rg-surface)"
      style={{ boxShadow: "var(--eased-rg-shadow-resting)" }}
    >
      <div className="flex items-center justify-between gap-3 border-b border-(--eased-rg-line-subtle) px-(--eased-rg-pad) py-3">
        <span className="eased-radio-checkout-cards-text-ui font-medium text-(--eased-rg-text)">
          {title}
        </span>
        {meta && (
          <span className="eased-radio-checkout-cards-text-ui-sm tabular-nums text-(--eased-rg-text-muted)">
            {meta}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function CheckoutDeliveryDemo() {
  const dropOffLabel = useId();
  const [speed, setSpeed] = useState<Speed>("express");
  const [dropOff, setDropOff] = useState<DropOff>("door");
  const handOff = speed !== "standard";
  const chooseSpeed = (next: Speed) => {
    setSpeed(next);
    if (next === "standard") setDropOff("door");
  };
  const price = SPEEDS.find((s) => s.value === speed)!.price;

  return (
    <DemoFrame title="Delivery" meta={price === 0 ? "Free" : usd.format(price)}>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4">
        <RadioCards
          aria-label="Delivery speed"
          name="speed"
          value={speed}
          onValueChange={chooseSpeed}
        >
          {SPEEDS.map((s) => (
            <RadioCard
              key={s.value}
              value={s.value}
              title={s.title}
              description={s.description}
              meta={s.price === 0 ? "Free" : usd.format(s.price)}
            />
          ))}
        </RadioCards>

        <div className="flex flex-col gap-1">
          <p
            id={dropOffLabel}
            className="eased-radio-checkout-cards-text-ui-sm font-medium text-(--eased-rg-text)"
          >
            Drop-off
          </p>
          <RadioGroup<DropOff>
            aria-labelledby={dropOffLabel}
            name="drop-off"
            value={dropOff}
            onValueChange={setDropOff}
          >
            <Radio value="door">Leave it at the door</Radio>
            <Radio
              value="hand"
              disabled={!handOff}
              description={
                handOff
                  ? "We text you 10 minutes before we arrive."
                  : "Available with Express or Overnight."
              }
            >
              Hand it to me
            </Radio>
          </RadioGroup>
        </div>
      </div>
    </DemoFrame>
  );
}

function ColumnsPlanDemo() {
  const [plan, setPlan] = useState<Plan>("pro");

  return (
    <DemoFrame title="Workspace plan" meta={plan === "pro" ? "$19/mo" : "$49/mo"}>
      <div className="p-4">
        <RadioCards<Plan>
          aria-label="Workspace plan"
          columns={2}
          value={plan}
          onValueChange={setPlan}
        >
          <RadioCard
            value="pro"
            icon={<SparklesIcon />}
            title="Pro"
            meta="$19"
            description="Unlimited projects and custom domains."
          />
          <RadioCard
            value="team"
            icon={<UsersIcon />}
            title="Team"
            meta="$49"
            description="Shared seats, SSO, and audit logs."
          />
        </RadioCards>
      </div>
    </DemoFrame>
  );
}

export default function EasedRadioCheckoutCardsDemo() {
  const [variant, setVariant] = useState<Variant>("checkout");

  return (
    <div className="eased-radio-checkout-cards-scope flex w-full flex-col items-center gap-5">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      {variant === "checkout" ? <CheckoutDeliveryDemo /> : <ColumnsPlanDemo />}
    </div>
  );
}
