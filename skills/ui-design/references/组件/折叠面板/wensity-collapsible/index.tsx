// https://ui.wensity.com/components/collapsible | MIT
// 移植说明：完整保留 Wensity 基于 @base-ui/react/collapsible 与 @tabler/icons-react 的五种变体（preview/card/section/sidebar/inline）及 ResizeObserver 渐隐预览高度测算；将原作 --primitive-* 令牌与 data-surface="panel" 面板样式加上 wensity-collapsible- 前缀并收进局部作用域 CSS，补齐受控开关、动态追加内容和禁用态演示。
import { useState } from "react";
import { IconPlus, IconMinus } from "@tabler/icons-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  type CollapsibleVariant,
} from "./collapsible";

const VARIANTS = [
  { key: "preview", label: "渐隐预览" },
  { key: "card", label: "卡片" },
  { key: "section", label: "分隔区块" },
  { key: "sidebar", label: "侧栏分组" },
  { key: "inline", label: "默认行内" },
] as const satisfies readonly { key: CollapsibleVariant; label: string }[];

const EXTRA_NOTE =
  "ResizeObserver re-measures scrollHeight whenever content mutates, so toggling extra notes while expanded smoothly adjusts the target height without clipping.";

export default function WensityCollapsibleDemo() {
  const [variant, setVariant] = useState<CollapsibleVariant>("preview");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [extraNote, setExtraNote] = useState(false);
  const [inlineOpen, setInlineOpen] = useState(true);

  return (
    <div className="wensity-collapsible-scope mx-auto flex w-full max-w-lg flex-col gap-4">
      <div className="flex justify-center">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={setVariant}
          ariaLabel="Wensity 折叠面板变体"
        />
      </div>

      {variant === "preview" && (
        <div className="rounded-xl border border-border bg-background p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-medium text-foreground">Release 2.4 Notes</p>
              <p className="text-xs text-muted-foreground">
                previewHeight = 96px · ResizeObserver
              </p>
            </div>
            <button
              type="button"
              onClick={() => setExtraNote((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
            >
              {extraNote ? (
                <>
                  <IconMinus className="size-3.5" stroke={1.9} />
                  移除段落
                </>
              ) : (
                <>
                  <IconPlus className="size-3.5" stroke={1.9} />
                  追加段落
                </>
              )}
            </button>
          </div>

          <Collapsible
            variant="preview"
            previewHeight={96}
            open={previewOpen}
            onOpenChange={setPreviewOpen}
          >
            <CollapsibleContent>
              <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
                <p>
                  Base UI panels animate from collapsed peek height to their measured
                  content height without requiring hard-coded max-height hacks. While
                  collapsed, a bottom linear mask signals that more content sits below
                  the fold.
                </p>
                <p>
                  Because the panel stays mounted with{" "}
                  <code className="rounded bg-muted px-1 py-0.5 text-xs text-foreground">
                    keepMounted
                  </code>{" "}
                  and{" "}
                  <code className="rounded bg-muted px-1 py-0.5 text-xs text-foreground">
                    hidden=&#123;false&#125;
                  </code>
                  , the visible preview lines remain selectable and accessible to
                  find-in-page search.
                </p>
                {extraNote && (
                  <p className="rounded-md bg-muted/60 px-3 py-2 text-xs text-foreground">
                    {EXTRA_NOTE}
                  </p>
                )}
              </div>
            </CollapsibleContent>
            <CollapsibleTrigger hideIcon className="w-fit text-foreground hover:opacity-75">
              {({ open }) => (open ? "Show less" : "Show more")}
            </CollapsibleTrigger>
          </Collapsible>
        </div>
      )}

      {variant === "card" && (
        <div className="flex flex-col gap-3">
          <Collapsible variant="card" defaultOpen>
            <CollapsibleTrigger>Workspace billing summary</CollapsibleTrigger>
            <CollapsibleContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Invoices are generated on the first business day of each month and include
                seat changes prorated to the hour.
              </p>
            </CollapsibleContent>
          </Collapsible>

          <Collapsible variant="card">
            <CollapsibleTrigger>API rate limits & burst quota</CollapsibleTrigger>
            <CollapsibleContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Standard workspaces allow 600 requests per minute with automatic burst
                buffering up to 2x for 30 seconds.
              </p>
            </CollapsibleContent>
          </Collapsible>

          <Collapsible variant="card" disabled>
            <CollapsibleTrigger>Enterprise audit stream (Disabled)</CollapsibleTrigger>
            <CollapsibleContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Available on Enterprise plans.
              </p>
            </CollapsibleContent>
          </Collapsible>
        </div>
      )}

      {variant === "section" && (
        <div className="rounded-xl border border-border bg-background px-5 py-1">
          <Collapsible variant="section" defaultOpen>
            <CollapsibleTrigger>How does Base UI measure panel height?</CollapsibleTrigger>
            <CollapsibleContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Base UI writes the real height into{" "}
                <code className="rounded bg-muted px-1 py-0.5 text-xs text-foreground">
                  --collapsible-panel-height
                </code>{" "}
                and flips data-starting-style / data-ending-style attributes for pure CSS
                transitions.
              </p>
            </CollapsibleContent>
          </Collapsible>

          <Collapsible variant="section">
            <CollapsibleTrigger>Can multiple sections stay open together?</CollapsibleTrigger>
            <CollapsibleContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Yes. Each Collapsible manages its own disclosure state independently unless
                you lift open and onOpenChange into a parent component.
              </p>
            </CollapsibleContent>
          </Collapsible>

          <Collapsible variant="section">
            <CollapsibleTrigger>Does it respect prefers-reduced-motion?</CollapsibleTrigger>
            <CollapsibleContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                All height, opacity, and chevron rotation transitions turn off cleanly when
                reduced motion is enabled.
              </p>
            </CollapsibleContent>
          </Collapsible>
        </div>
      )}

      {variant === "sidebar" && (
        <div className="rounded-xl border border-border bg-background p-3">
          <div className="flex flex-col gap-1">
            <Collapsible variant="sidebar" defaultOpen>
              <CollapsibleTrigger>Components</CollapsibleTrigger>
              <CollapsibleContent>
                <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
                  <li className="rounded-md px-2.5 py-1.5 hover:bg-muted/60 hover:text-foreground">
                    Collapsible
                  </li>
                  <li className="rounded-md px-2.5 py-1.5 hover:bg-muted/60 hover:text-foreground">
                    Accordion
                  </li>
                  <li className="rounded-md px-2.5 py-1.5 hover:bg-muted/60 hover:text-foreground">
                    Disclosure
                  </li>
                </ul>
              </CollapsibleContent>
            </Collapsible>

            <Collapsible variant="sidebar">
              <CollapsibleTrigger>Tokens & Motion</CollapsibleTrigger>
              <CollapsibleContent>
                <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
                  <li className="rounded-md px-2.5 py-1.5 hover:bg-muted/60 hover:text-foreground">
                    Surface elevation
                  </li>
                  <li className="rounded-md px-2.5 py-1.5 hover:bg-muted/60 hover:text-foreground">
                    Timing curves
                  </li>
                </ul>
              </CollapsibleContent>
            </Collapsible>
          </div>
        </div>
      )}

      {variant === "inline" && (
        <div className="rounded-xl border border-border bg-background p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              受控状态：{inlineOpen ? "已展开" : "已收起"}
            </span>
            <button
              type="button"
              onClick={() => setInlineOpen((v) => !v)}
              className="cursor-pointer rounded-md border border-border px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted/60"
            >
              外部切换
            </button>
          </div>
          <Collapsible variant="inline" open={inlineOpen} onOpenChange={setInlineOpen}>
            <CollapsibleTrigger>
              {({ open }) => (open ? "Hide implementation details" : "View implementation details")}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                The inline variant removes container chrome so disclosures blend into dense
                settings rows, footnotes, or compact inspector panels.
              </p>
            </CollapsibleContent>
          </Collapsible>
        </div>
      )}
    </div>
  );
}
