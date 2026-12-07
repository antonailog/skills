// 来源: https://reui.io/components/emoji-picker | 许可证: MIT
// 移植说明: 原作基于 Base UI 风格 shadcn 原语，适配为工程内 Radix 版 @/ui/popover 与 @/ui/dropdown-menu（asChild + onOpenAutoFocus/onCloseAutoFocus）；将默认 CDN 数据拉取改为直接接入已安装的本地 emojibase-data 离线包确保秒开；图标从 IconPlaceholder 替换为 lucide-react；用 VariantTabs 同时展示 c-emoji-picker-1 内联虚拟化面板（含自定义工作区表情）与 c-emoji-picker-6 冒号短码联想示例。

import { useState } from "react"
import { VariantTabs } from "@/lib/variant-tabs"
import { Card } from "./card"
import {
  EmojiPicker,
  EmojiPickerPanel,
  type EmojiPickerCustomEmoji,
} from "./emoji-picker"
import { ShortcodeComposerPattern } from "./shortcode-composer"

const VARIANTS = [
  { key: "inline", label: "内联网格 + 自定义表情" },
  { key: "shortcode", label: "冒号短码联想" },
] as const

function badgeSvg(label: string, bg: string, fg = "#fff") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="16" fill="${bg}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" font-family="ui-sans-serif,system-ui,sans-serif" font-size="22" font-weight="800">${label}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const WORKSPACE_EMOJIS: EmojiPickerCustomEmoji[] = [
  {
    id: "shipit",
    label: "ship it",
    shortcodes: ["shipit", "lgtm"],
    tags: ["deploy", "release", "approve"],
    category: "workspace",
    src: badgeSvg("GO", "#10b981"),
  },
  {
    id: "lgtm",
    label: "looks good to me",
    shortcodes: ["lgtm_badge"],
    tags: ["review", "approve", "pr"],
    category: "workspace",
    src: badgeSvg("OK", "#2563eb"),
  },
  {
    id: "p0",
    label: "priority zero",
    shortcodes: ["p0", "urgent"],
    tags: ["bug", "hotfix", "incident"],
    category: "workspace",
    src: badgeSvg("P0", "#ef4444"),
  },
  {
    id: "wip",
    label: "work in progress",
    shortcodes: ["wip", "draft"],
    tags: ["building", "dev"],
    category: "workspace",
    src: badgeSvg("WIP", "#f59e0b"),
  },
  {
    id: "vibe",
    label: "design approved",
    shortcodes: ["design_ok"],
    tags: ["ui", "ux", "figma"],
    category: "workspace",
    src: badgeSvg("UX", "#8b5cf6"),
  },
]

export default function ReUIEmojiPickerDemo() {
  const [variant, setVariant] =
    useState<(typeof VARIANTS)[number]["key"]>("inline")
  const [value, setValue] = useState<string | null>(null)

  return (
    <div className="flex w-full max-w-[480px] flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "inline" ? (
        <div className="flex flex-col items-center gap-2.5">
          <Card className="w-fit py-0">
            <EmojiPicker
              value={value}
              onValueChange={setValue}
              customCategories={[{ id: "workspace", label: "Workspace" }]}
              customEmojis={WORKSPACE_EMOJIS}
              defaultRecent={[
                { id: "1F525", count: 5 },
                { id: "1F680", count: 4 },
                { id: "1F389", count: 3 },
                { id: "1F44D", count: 2 },
              ]}
            >
              <EmojiPickerPanel />
            </EmojiPicker>
          </Card>
          <p className="text-xs text-muted-foreground">
            {value ? (
              <>
                当前选中：<span className="font-medium text-foreground">{value}</span>
              </>
            ) : (
              "支持搜索、短码、分类跳转、最近常用、肤色切换与自定义工作区表情"
            )}
          </p>
        </div>
      ) : (
        <ShortcodeComposerPattern />
      )}
    </div>
  )
}
