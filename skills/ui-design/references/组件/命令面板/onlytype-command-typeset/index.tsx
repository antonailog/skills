// 来源：https://thedirectors.agency/ui/docs/command/ （0nlyType，luv-jeri/0nlyType，原始 https://thedirectors.agency/ui/r/command.json、0nlytype.json、scrollbar.json） · 许可证：MIT（仓库 LICENCE；字体 Archivo / Bodoni Moda 为 SIL OFL 1.1）
// 移植：ui/ 下 command、scrollbar、refs 照 registry 原样搬，类名 ot- 前缀换成 onlytype-command-typeset-；基础包 registry:base 只取命令面板用到的
// tokens、reset、kbd、corners 和默认字体对 Parma（fonts.css，字体族名加前缀），收窄到 Demo 根 .onlytype-command-typeset，深色（原作 nocturne）跟 html.dark。
// CommandDialog 原作是 Radix Dialog（portal 到 body、fixed），这里改成关在 520px 框里的 absolute 弹层，开合动画照原作；面板默认打开且不抢焦点，
// 点「Search ⌘K」或在框内按 ⌘K / Ctrl+K 重新打开并聚焦输入框。三种版式（headline / mesostic / index）用 VariantTabs 切，内容照原作文档示例（mesostic 带初始查询 "ar"）。
// 选中一行（回车或点击）后收起，框底显示「执行了 xxx」（原作示例也是设一条状态消息后关闭）。
import * as React from "react"
import { VariantTabs } from "@/lib/variant-tabs"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandHint,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "./ui/command"
import "./fonts.css"
import "./onlytype.css"

type Variant = "headline" | "mesostic" | "index"
const VARIANTS: { key: Variant; label: string }[] = [
  { key: "headline", label: "headline" },
  { key: "mesostic", label: "mesostic" },
  { key: "index", label: "index" },
]

const PROJECTS: [string, string][] = [
  ["Halden", "Identity, 2026"],
  ["Northlight", "Web, 2026"],
  ["Oda Studio", "Identity, 2025"],
  ["Tidewater", "Motion, 2025"],
  ["Marram", "Web, 2025"],
]

export default function Demo() {
  const [variant, setVariant] = React.useState<Variant>("headline")
  const [open, setOpen] = React.useState(true)
  const [focusInput, setFocusInput] = React.useState(false)
  const [ran, setRan] = React.useState<string | null>(null)
  const frame = React.useRef<HTMLDivElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)

  const openByUser = () => {
    setFocusInput(true)
    setOpen(true)
    if (open) frame.current?.querySelector<HTMLElement>("[cmdk-input]")?.focus({ preventScroll: true })
  }
  const setOpenAndReturnFocus = (next: boolean) => {
    if (!next && frame.current?.querySelector("[data-slot=command-dialog]")?.contains(document.activeElement)) {
      trigger.current?.focus({ preventScroll: true })
    }
    setOpen(next)
  }
  const run = (label: string) => {
    setRan(label)
    setOpenAndReturnFocus(false)
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={(v) => { setVariant(v); setFocusInput(false); setOpen(true) }} />
      <div
        ref={frame}
        tabIndex={-1}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
            e.preventDefault()
            openByUser()
          }
        }}
        className="onlytype-command-typeset relative h-[520px] w-full overflow-hidden rounded-xl border border-border outline-none"
      >
        {/* 简单的页面背景 */}
        <div className="flex items-baseline justify-between gap-4 px-8 pt-6">
          <span style={{ fontSize: "var(--ot-mp)", color: "var(--ot-ink)" }}>Studio</span>
          <button
            ref={trigger}
            type="button"
            onClick={openByUser}
            className="inline-flex cursor-pointer items-baseline gap-3 border-0 bg-transparent p-0"
            style={{ color: "var(--ot-ink)" }}
          >
            Search <kbd className="onlytype-command-typeset-kbd">⌘K</kbd>
          </button>
        </div>
        <div className="px-8 pt-10">
          <p style={{ fontSize: "var(--ot-f)", lineHeight: "var(--ot-f-lh)", letterSpacing: "var(--ot-f-tr)", color: "var(--ot-ink)" }}>
            Selected work
          </p>
          <p className="mt-4 max-w-[34ch]" style={{ color: "var(--ot-graphite)" }}>
            Identity, web and motion for people who make things. Five projects, two years.
          </p>
        </div>

        <CommandDialog
          key={variant}
          open={open}
          onOpenChange={setOpenAndReturnFocus}
          autoFocus={focusInput}
          title="Search projects and actions"
          variant={variant}
          defaultSearch={variant === "mesostic" ? "ar" : ""}
        >
          <CommandInput placeholder="Type to search" />
          <CommandList>
            <CommandEmpty>Nothing matches. Try a project, like Halden.</CommandEmpty>
            <CommandGroup heading="Projects">
              {PROJECTS.map(([name, hint]) => (
                <CommandItem key={name} value={name} onSelect={() => run(name)}>
                  {name}
                  <CommandHint>{hint}</CommandHint>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Actions">
              <CommandItem value="Start a project" onSelect={() => run("Start a project")}>
                Start a project
              </CommandItem>
              <CommandItem value="Show the grid" keywords={["layout"]} onSelect={() => run("Show the grid")}>
                Show the grid
                <CommandShortcut>G</CommandShortcut>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </CommandDialog>

        <p
          aria-live="polite"
          className="pointer-events-none absolute inset-x-0 bottom-4 z-[60] text-center"
          style={{ fontSize: "var(--ot-pp)", color: "var(--ot-pencil)" }}
        >
          {ran ? `执行了 ${ran}` : ""}
        </p>
      </div>
    </div>
  )
}
