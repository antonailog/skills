// 来源：https://thedirectors.agency/ui/docs/resizable/ （0nlyType，luv-jeri/0nlyType，MIT；字体 Archivo 为 SIL OFL 1.1）
// 移植：resizable.tsx 与 resizable.css 原样搬入，tokens / 样式作用域收窄到 .otrr（深色切换 Nocturne 色板），Archivo 可变宽度字体带 onlytype-resizable-rule- 前缀内联以完整还原 fit 变体的字宽轴压缩/拉伸。
// 工程未装 @chenglou/pretext，flow 变体改用 Canvas 2D measureText 按实时栏宽与行高跨栏排布段落；在 560px 迷你框内提供 Rule / Nested / Fit / Flow 四套原作形态及「常显读数」开关。
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Checkbox } from "@/ui/checkbox";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  ResizableTitle,
} from "./resizable";
import "./onlytype.css";

const STORY =
  "The ferry line has run between the islands since 1911, and for most of that time its timetable was the only thing anyone read. The flag stayed; the anchor came and went with each new owner. What the islanders asked for was simple: a timetable large enough to read from the quay, the boats' names where they could find them, and nothing on the hulls that the type did not already say. Every winter the harbour master checks the paint on the pier boards, replaces any slat the salt has taken, and leaves the lettering alone. By April the first crossing leaves at six, the wake still white against dark water, and the new sheet is pinned behind glass before the ticket window opens.";

const MODES = [
  { key: "rule", label: "Rule · 标尺着墨" },
  { key: "nested", label: "Nested · 横纵嵌套" },
  { key: "fit", label: "Fit · 木活字适配" },
  { key: "flow", label: "Flow · 跨栏流排" },
] as const;

export default function Demo() {
  const [mode, setMode] = useState<string>("rule");
  const [pinReadout, setPinReadout] = useState(false);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <VariantTabs items={MODES} value={mode} onChange={setMode} />
        <label className="flex cursor-pointer items-center gap-2 text-[13px] text-neutral-700 dark:text-neutral-300">
          <Checkbox
            checked={pinReadout}
            onCheckedChange={(v) => setPinReadout(v === true)}
          />
          常显着墨与占比读数
        </label>
      </div>

      <div className="otrr relative h-[560px] w-full overflow-hidden rounded-xl border">
        <div className="flex h-full flex-col p-8">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <span className="ot-label">
              0nlyType / Resizable —{" "}
              {mode === "rule" && "Hover or drag the rule to ink it and draw the dimension line"}
              {mode === "nested" && "Horizontal and vertical rules nested in one sheet"}
              {mode === "fit" && "Wood-type fit: width axis condenses first, then font size adapts"}
              {mode === "flow" && "Continued newspaper columns: drag the rule and the column break follows"}
            </span>
            <span className="ot-pp text-[color:var(--ot-pencil)]">
              Arrows ±5% · Shift ±10% · Home / End
            </span>
          </div>

          <div className="min-h-0 flex-1">
            {mode === "rule" && (
              <ResizablePanelGroup direction="horizontal" className="h-full">
                <ResizablePanel defaultSize={46} minSize={20}>
                  <p className="ot-mp mb-3 text-[color:var(--ot-ink)]">The brief</p>
                  <p className="max-w-[44ch]">
                    A new identity for a ferry line that has run between the islands since 1911.
                    The vessels cross four times a day in winter and twelve in July.
                  </p>
                  <p className="mt-4 max-w-[44ch] text-[color:var(--ot-pencil)]">
                    Point at or drag the hairline rule between the two panes: the rule inks from
                    hairline to stroke, and edge-to-edge percentage dimensions appear along the foot.
                  </p>
                </ResizablePanel>
                <ResizableHandle
                  aria-label="Width of the brief"
                  data-force={pinReadout ? "hover" : undefined}
                />
                <ResizablePanel defaultSize={54} minSize={20}>
                  <p className="ot-mp mb-3 text-[color:var(--ot-ink)]">The notes</p>
                  <p className="max-w-[44ch]">
                    Keep the flag. Lose the anchor. The timetable is the real product.
                  </p>
                  <p className="mt-4 max-w-[44ch] text-[color:var(--ot-pencil)]">
                    Every dimension sits in tabular figures so numbers never jitter while you drag
                    or step with keyboard arrows.
                  </p>
                </ResizablePanel>
              </ResizablePanelGroup>
            )}

            {mode === "nested" && (
              <ResizablePanelGroup direction="horizontal" className="h-full">
                <ResizablePanel defaultSize={36} minSize={20}>
                  <p className="ot-mp mb-3 text-[color:var(--ot-ink)]">Index</p>
                  <ul className="space-y-2 text-[color:var(--ot-graphite)]">
                    <li className="text-[color:var(--ot-ink)]">01 · Pier timetable</li>
                    <li>02 · Vessel hull marks</li>
                    <li>03 · Ticket stub &amp; stamp</li>
                    <li>04 · Harbour signage</li>
                  </ul>
                </ResizablePanel>
                <ResizableHandle
                  aria-label="Width of the index"
                  data-force={pinReadout ? "hover" : undefined}
                />
                <ResizablePanel defaultSize={64} minSize={30} className="!p-0">
                  <ResizablePanelGroup direction="vertical" className="h-full border-0">
                    <ResizablePanel defaultSize={58} minSize={25}>
                      <p className="ot-mp mb-2 text-[color:var(--ot-ink)]">Specimen sheet</p>
                      <p className="max-w-[50ch]">
                        Drag the horizontal rule below to see vertical dimension lines drawn along
                        the right margin of each pane.
                      </p>
                    </ResizablePanel>
                    <ResizableHandle
                      aria-label="Height of specimen sheet"
                      data-force={pinReadout ? "hover" : undefined}
                    />
                    <ResizablePanel defaultSize={42} minSize={25}>
                      <p className="ot-mp mb-2 text-[color:var(--ot-ink)]">Colophon</p>
                      <p className="max-w-[50ch] text-[color:var(--ot-pencil)]">
                        Set in Archivo variable width. Dotted construction lines mark the outer
                        measure; hairlines ink on engagement.
                      </p>
                    </ResizablePanel>
                  </ResizablePanelGroup>
                </ResizablePanel>
              </ResizablePanelGroup>
            )}

            {mode === "fit" && (
              <ResizablePanelGroup direction="horizontal" variant="fit" className="h-full">
                <ResizablePanel defaultSize={60} minSize={18}>
                  <ResizableTitle>Halden</ResizableTitle>
                  <p className="mt-4">The line, its flag and its timetable.</p>
                </ResizablePanel>
                <ResizableHandle
                  aria-label="Width of Halden"
                  data-force={pinReadout ? "hover" : undefined}
                />
                <ResizablePanel defaultSize={40} minSize={18}>
                  <ResizableTitle>Quay</ResizableTitle>
                  <p className="mt-4">Where the timetable is read.</p>
                </ResizablePanel>
              </ResizablePanelGroup>
            )}

            {mode === "flow" && (
              <div className="flex h-full items-center">
                <ResizablePanelGroup
                  direction="horizontal"
                  variant="flow"
                  text={STORY}
                  className="w-full"
                >
                  <ResizablePanel defaultSize={48} minSize={25} />
                  <ResizableHandle
                    aria-label="Width of the first column"
                    data-force={pinReadout ? "hover" : undefined}
                  />
                  <ResizablePanel defaultSize={52} minSize={25} />
                </ResizablePanelGroup>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
