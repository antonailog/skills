// https://ui.shadcn.com/docs/components/accordion | MIT
// 移植说明：保留 Radix（new-york-v4）与 Base UI（base-nova）双实现及官方示例文案，补齐禁用项演示与 Base UI 面板高度关键帧。
import { useState } from "react"

import { VariantTabs } from "@/lib/variant-tabs"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./accordion"
import {
  BaseAccordion,
  BaseAccordionContent,
  BaseAccordionItem,
  BaseAccordionTrigger,
} from "./accordion-base"

const VARIANTS = [
  { key: "single", label: "Radix 单开" },
  { key: "multiple", label: "Radix 多开" },
  { key: "base", label: "Base UI" },
] as const

type VariantKey = (typeof VARIANTS)[number]["key"]

const ITEMS = [
  {
    value: "item-1",
    title: "Product Information",
    paragraphs: [
      "Our flagship product combines cutting-edge technology with sleek design. Built with premium materials, it offers unparalleled performance and reliability.",
      "Key features include advanced processing capabilities, and an intuitive user interface designed for both beginners and experts.",
    ],
  },
  {
    value: "item-2",
    title: "Shipping Details",
    paragraphs: [
      "We offer worldwide shipping through trusted courier partners. Standard delivery takes 3-5 business days, while express shipping ensures delivery within 1-2 business days.",
      "All orders are carefully packaged and fully insured. Track your shipment in real-time through our dedicated tracking portal.",
    ],
  },
  {
    value: "item-3",
    title: "Return Policy",
    paragraphs: [
      "We stand behind our products with a comprehensive 30-day return policy. If you're not completely satisfied, simply return the item in its original condition.",
      "Our hassle-free return process includes free return shipping and full refunds processed within 48 hours of receiving the returned item.",
    ],
  },
  {
    value: "item-4",
    title: "Extended Warranty (Disabled)",
    disabled: true,
    paragraphs: [
      "Extended coverage is currently unavailable for this region.",
    ],
  },
] as const

export default function ShadcnAccordionDemo() {
  const [variant, setVariant] = useState<VariantKey>("single")

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-5">
      <div className="flex justify-center">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={setVariant}
          ariaLabel="手风琴实现与模式"
        />
      </div>

      {variant === "single" && (
        <Accordion
          type="single"
          collapsible
          className="w-full"
          defaultValue="item-1"
        >
          {ITEMS.map((item) => (
            <AccordionItem
              key={item.value}
              value={item.value}
              disabled={"disabled" in item ? item.disabled : false}
            >
              <AccordionTrigger>{item.title}</AccordionTrigger>
              <AccordionContent className="flex flex-col gap-3 text-balance">
                {item.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}

      {variant === "multiple" && (
        <Accordion
          type="multiple"
          className="w-full"
          defaultValue={["item-1", "item-2"]}
        >
          {ITEMS.map((item) => (
            <AccordionItem
              key={item.value}
              value={item.value}
              disabled={"disabled" in item ? item.disabled : false}
            >
              <AccordionTrigger>{item.title}</AccordionTrigger>
              <AccordionContent className="flex flex-col gap-3 text-balance">
                {item.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}

      {variant === "base" && (
        <BaseAccordion className="w-full" defaultValue={["item-1"]}>
          {ITEMS.map((item) => (
            <BaseAccordionItem
              key={item.value}
              value={item.value}
              disabled={"disabled" in item ? item.disabled : false}
            >
              <BaseAccordionTrigger>{item.title}</BaseAccordionTrigger>
              <BaseAccordionContent className="flex flex-col gap-3 text-balance">
                {item.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </BaseAccordionContent>
            </BaseAccordionItem>
          ))}
        </BaseAccordion>
      )}
    </div>
  )
}
