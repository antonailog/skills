// https://www.boardui.com/zh-hans/components/accordion | MIT
// 移植说明：完整演示 BoardUI 三种变体（divided / contained / separated）、chevron/plus 指示器、单开/多开、RTL 与禁用态，以及 React Aria 原生 hidden="until-found" 与平滑模糊揭示。
import { useState } from "react"
import {
  RiBankCardLine,
  RiNotification3Line,
  RiShieldKeyholeLine,
} from "@remixicon/react"

import { VariantTabs } from "@/lib/variant-tabs"
import { cn } from "@/lib/utils"

import { Accordion, AccordionItem, type AccordionVariant } from "./accordion"

const VARIANTS = [
  { key: "divided", label: "Divided" },
  { key: "contained", label: "Contained" },
  { key: "separated", label: "Separated" },
] as const

const FAQ_ITEMS = [
  {
    id: "billing",
    title: "How does billing work?",
    content:
      "Plans are billed at the start of each month for every active seat. Seats you add mid-month are prorated, and you can download every invoice from Settings.",
  },
  {
    id: "plans",
    title: "Can I change plans later?",
    content:
      "Yes. Upgrades apply right away, and downgrades take effect at the end of the current billing period, so you never lose access you have paid for.",
  },
  {
    id: "data",
    title: "What happens to my data if I cancel?",
    content:
      "Your workspace stays readable for 30 days, so you can export everything. After that it is deleted for good.",
  },
] as const

const SETTINGS_ITEMS = [
  {
    id: "notifications",
    icon: RiNotification3Line,
    title: "Notifications",
    description: "Email, push, and Slack",
    content:
      "Choose which workspace events trigger instant alerts versus daily digests. Channel overrides apply to active threads only.",
    isDisabled: false,
  },
  {
    id: "security",
    icon: RiShieldKeyholeLine,
    title: "Security",
    description: "Two-factor sign-in and sessions",
    content:
      "Require hardware passkeys or TOTP codes for every member, and revoke inactive browser sessions after 14 days.",
    isDisabled: false,
  },
  {
    id: "billing",
    icon: RiBankCardLine,
    title: "Billing",
    description: "Managed by your workspace owner",
    content:
      "Contact your workspace owner to update payment methods or adjust seat limits.",
    isDisabled: true,
  },
] as const

const RTL_ITEMS = [
  {
    id: "billing",
    title: "كيف تعمل الفوترة؟",
    content:
      "تُحتسب الخطط في بداية كل شهر لكل مقعد نشط، وتُحتسب المقاعد المضافة منتصف الشهر بالتناسب مع إمكانية تنزيل الفواتير من الإعدادات.",
  },
  {
    id: "plans",
    title: "هل يمكنني تغيير الخطة لاحقًا؟",
    content:
      "نعم، تُطبّق الترقيات فورًا، بينما تسري التخفيضات مع نهاية دورة الفوترة الحالية.",
  },
  {
    id: "data",
    title: "ماذا يحدث لبياناتي عند الإلغاء؟",
    content:
      "تبقى مساحة العمل قابلة للقراءة والتصدير لمدة 30 يومًا قبل الحذف النهائي.",
  },
] as const

export default function BoardUIAccordionDemo() {
  const [variant, setVariant] = useState<AccordionVariant>("contained")
  const [indicator, setIndicator] = useState<"chevron" | "plus">("plus")
  const [multiple, setMultiple] = useState(false)
  const [rtl, setRtl] = useState(false)

  const handleVariantChange = (next: AccordionVariant) => {
    setVariant(next)
    if (next === "contained") setIndicator("plus")
    else setIndicator("chevron")
  }

  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={handleVariantChange}
          ariaLabel="容器变体"
        />

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() =>
              setIndicator((v) => (v === "chevron" ? "plus" : "chevron"))
            }
            className="cursor-pointer rounded-md border border-border bg-background px-2.5 py-1.5 font-medium text-foreground transition-colors hover:bg-muted"
          >
            图标: {indicator === "plus" ? "Plus → ×" : "Chevron"}
          </button>
          <button
            type="button"
            onClick={() => setMultiple((v) => !v)}
            className={cn(
              "cursor-pointer rounded-md border px-2.5 py-1.5 font-medium transition-colors",
              multiple
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background text-foreground hover:bg-muted",
            )}
          >
            {multiple ? "多开" : "单开"}
          </button>
          <button
            type="button"
            onClick={() => setRtl((v) => !v)}
            className={cn(
              "cursor-pointer rounded-md border px-2.5 py-1.5 font-medium transition-colors",
              rtl
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background text-foreground hover:bg-muted",
            )}
          >
            {rtl ? "RTL" : "LTR"}
          </button>
        </div>
      </div>

      <div dir={rtl ? "rtl" : "ltr"}>
        {rtl ? (
          <Accordion
            key={`rtl-${variant}-${multiple}`}
            variant={variant}
            indicator={indicator}
            allowsMultipleExpanded={multiple}
            defaultExpandedKeys={["billing"]}
          >
            {RTL_ITEMS.map((item) => (
              <AccordionItem key={item.id} id={item.id} title={item.title}>
                <p>{item.content}</p>
              </AccordionItem>
            ))}
          </Accordion>
        ) : variant === "separated" ? (
          <Accordion
            key={`sep-${multiple}`}
            variant="separated"
            indicator={indicator}
            allowsMultipleExpanded={multiple}
            defaultExpandedKeys={["notifications"]}
          >
            {SETTINGS_ITEMS.map((item) => (
              <AccordionItem
                key={item.id}
                id={item.id}
                icon={item.icon}
                title={item.title}
                description={item.description}
                isDisabled={item.isDisabled}
              >
                <p>{item.content}</p>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <Accordion
            key={`${variant}-${multiple}`}
            variant={variant}
            indicator={indicator}
            allowsMultipleExpanded={multiple}
            defaultExpandedKeys={[variant === "contained" ? "plans" : "billing"]}
          >
            {FAQ_ITEMS.map((item) => (
              <AccordionItem key={item.id} id={item.id} title={item.title}>
                <p>{item.content}</p>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </div>
    </div>
  )
}
