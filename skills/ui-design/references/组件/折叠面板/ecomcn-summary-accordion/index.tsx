// https://ecomcn.vercel.app/blocks/product-details-accordion | MIT
// 移植说明：完整保留 ecomcn ProductDetailsAccordion、ProductDetailsSection、ProductDetailsSpecs 与 useProductDetailsAccordion 及 Motion 无弹跳出版级缓动（[0.2, 0, 0, 1]）；本地附带 Radix Accordion 原语，并演示多开（默认）与受控单开模式及顶部 Expand all 联动。
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  ProductDetailsAccordion,
  ProductDetailsSection,
  ProductDetailsSpecs,
  useProductDetailsAccordion,
} from "./product-details-accordion";

const MODES = [
  { key: "multiple", label: "多开（默认）" },
  { key: "single", label: "单开（受控）" },
] as const;

type ModeKey = (typeof MODES)[number]["key"];

const ALL_SECTION_IDS = ["materials", "care", "shipping", "maker"];

function ExpandAllBar() {
  const { open, setOpen } = useProductDetailsAccordion();
  const allOpen = open.length === ALL_SECTION_IDS.length;

  return (
    <div className="flex items-center justify-between pb-3">
      <span className="text-xs text-muted-foreground tabular-nums">
        {open.length} / {ALL_SECTION_IDS.length} open
      </span>
      <button
        type="button"
        onClick={() => setOpen(allOpen ? [] : ALL_SECTION_IDS)}
        className="cursor-pointer text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
      >
        {allOpen ? "Collapse all" : "Expand all"}
      </button>
    </div>
  );
}

function SectionsContent() {
  return (
    <>
      <ProductDetailsSection
        id="materials"
        title="Materials"
        summary="Organic cotton · Belgian linen"
      >
        <ProductDetailsSpecs
          items={[
            ["Shell", "100% GOTS organic cotton (340 gsm)"],
            ["Lining", "Unbleached Belgian flax linen"],
            ["Hardware", "Brushed solid brass, unlacquered"],
            ["Dimensions", "38 × 42 × 14 cm"],
          ]}
        />
        <p>
          Woven tightly enough to shed light rain without a synthetic coating;
          softens visibly with every season of carry.
        </p>
      </ProductDetailsSection>

      <ProductDetailsSection
        id="care"
        title="Care"
        summary="Spot clean · Air dry flat"
      >
        <p>
          Brush off surface dust with a dry bristle brush. For spills, dab with
          cool water and mild soap, then air dry away from direct heat.
        </p>
        <p>
          Do not machine wash or tumble dry — the unlacquered brass hardware
          develops a warm patina over time.
        </p>
      </ProductDetailsSection>

      <ProductDetailsSection
        id="shipping"
        title="Shipping & Returns"
        summary="Free over $300 · 30-day returns"
      >
        <ProductDetailsSpecs
          items={[
            ["Standard", "3–5 business days (free over $300)"],
            ["Express", "1–2 business days worldwide"],
            ["Returns", "Unworn within 30 days, prepaid label"],
          ]}
        />
      </ProductDetailsSection>

      <ProductDetailsSection
        id="maker"
        title="The Maker"
        summary="Cut & sewn in Porto"
      >
        <p>
          Made in small batches of 120 units by a family-owned workshop outside
          Porto, Portugal. Each piece is numbered inside the interior pocket.
        </p>
      </ProductDetailsSection>
    </>
  );
}

export default function EcomcnSummaryAccordionDemo() {
  const [mode, setMode] = useState<ModeKey>("multiple");
  const [singleOpen, setSingleOpen] = useState<string[]>(["materials"]);

  const handleSingleChange = (next: string[]) => {
    if (next.length <= 1) {
      setSingleOpen(next);
      return;
    }
    const newlyOpened = next.find((id) => !singleOpen.includes(id));
    setSingleOpen(newlyOpened ? [newlyOpened] : [next[next.length - 1]]);
  };

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <div className="flex justify-center">
        <VariantTabs
          items={MODES}
          value={mode}
          onChange={setMode}
          ariaLabel="展开模式"
        />
      </div>

      <div className="rounded-xl border border-border bg-background px-6 py-5">
        {mode === "multiple" ? (
          <ProductDetailsAccordion key="multiple" defaultOpen={["materials"]}>
            <ExpandAllBar />
            <SectionsContent />
          </ProductDetailsAccordion>
        ) : (
          <ProductDetailsAccordion
            key="single"
            open={singleOpen}
            onOpenChange={handleSingleChange}
          >
            <SectionsContent />
          </ProductDetailsAccordion>
        )}
      </div>
    </div>
  );
}
