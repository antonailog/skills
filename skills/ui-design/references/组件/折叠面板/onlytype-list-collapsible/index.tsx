// 来源: https://thedirectors.agency/ui/docs/collapsible/ | 许可证: MIT
// 移植说明: 保留原作原生 <details> 与 tail / catchword / sotto 三种排版变体；将 0nlyType CSS tokens、ot-btn[quiet]、ot-arrive/ot-sotto 动画加上 onlytype-list-collapsible- 前缀并收窄到 Demo 根容器

"use client"

import { useState } from "react"
import { VariantTabs } from "@/lib/variant-tabs"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleList,
  CollapsibleTrigger,
} from "./collapsible"
import "./collapsible.css"

const VARIANTS = [
  { key: "tail", label: "Tail · 尾部计数" },
  { key: "catchword", label: "Catchword · 引词滑移" },
  { key: "sotto", label: "Sotto · 细字低语" },
] as const

type VariantKey = (typeof VARIANTS)[number]["key"]

const HEAD_ROWS = [
  "Josef Müller-Brockmann",
  "Jan Tschichold",
  "Emil Ruder",
]

const REST_ROWS = [
  "Karl Gerstner",
  "Wim Crouwel",
  "Armin Hofmann",
  "Otl Aicher",
]

export default function OnlytypeListCollapsibleDemo() {
  const [variant, setVariant] = useState<VariantKey>("tail")

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <VariantTabs
        items={VARIANTS}
        value={variant}
        onChange={setVariant}
        ariaLabel="0nlyType 折叠变体"
      />

      <div className="onlytype-list-collapsible-scope w-full max-w-[420px] rounded-lg border border-border/60 px-6 py-5">
        <CollapsibleList>
          {HEAD_ROWS.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </CollapsibleList>

        {variant === "tail" && (
          <Collapsible key="tail" variant="tail">
            <CollapsibleTrigger openLabel={`Hide these ${REST_ROWS.length}`}>
              and {REST_ROWS.length} more
            </CollapsibleTrigger>
            <CollapsibleContent>
              <CollapsibleList>
                {REST_ROWS.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </CollapsibleList>
            </CollapsibleContent>
          </Collapsible>
        )}

        {variant === "catchword" && (
          <Collapsible key="catchword" variant="catchword">
            <CollapsibleTrigger openLabel="Hide">
              {REST_ROWS[0]}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <CollapsibleList>
                {REST_ROWS.slice(1).map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </CollapsibleList>
            </CollapsibleContent>
          </Collapsible>
        )}

        {variant === "sotto" && (
          <Collapsible key="sotto" variant="sotto">
            <CollapsibleTrigger openLabel="Show fewer">
              Show {REST_ROWS.length} more
            </CollapsibleTrigger>
            <CollapsibleContent>
              <CollapsibleList>
                {REST_ROWS.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </CollapsibleList>
            </CollapsibleContent>
          </Collapsible>
        )}
      </div>
    </div>
  )
}
