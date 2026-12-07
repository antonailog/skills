// 来源: https://reui.io/components/emoji-picker (c-emoji-picker-3) | 许可证: MIT
// 移植说明: 原作使用 Base UI 版 TooltipTrigger(render=) 与 ReUI EmojiPicker，适配为工程内 Radix 版 @/ui/tooltip (asChild) 与同目录自包含 ReUI EmojiPicker（本地 emojibase-data 离线加载）；图标从 IconPlaceholder 替换为 lucide-react 的 SmilePlusIcon；头像改用内联 SVG 数据 URI 避免离线破图。

"use client"

import { useId, useRef, useState } from "react"
import { SmilePlusIcon } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar"
import { Button } from "@/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/ui/tooltip"
import {
  DEFAULT_EMOJI_PICKER_I18N,
  EmojiPicker,
  EmojiPickerCategories,
  EmojiPickerContent,
  EmojiPickerFooter,
  EmojiPickerHeader,
  EmojiPickerList,
  EmojiPickerPreview,
  EmojiPickerSearch,
  EmojiPickerSkinTone,
  EmojiPickerTrigger,
  EmojiPickerValue,
  findEmoji,
  getEmojiValue,
  useEmojiPicker,
  type EmojiPickerEmoji,
  type EmojiPickerSkinTone as SkinTone,
} from "./emoji-picker"
import { Item, ItemContent, ItemMedia, ItemTitle } from "./item"

type Reaction = {
  /** The toned value, so each skin tone gets a pill of its own. */
  emoji: string
  label: string
  /** Everyone else who reacted, in the order they did. */
  people: string[]
  mine: boolean
}

const INITIAL_REACTIONS: Reaction[] = [
  {
    emoji: "🎉",
    label: "party popper",
    people: ["Amara Okafor", "Priya Shah"],
    mine: true,
  },
  {
    emoji: "🚀",
    label: "rocket",
    people: ["Daniel Kim", "Michael Rodriguez", "Priya Shah"],
    mine: false,
  },
  {
    emoji: "👍🏽",
    label: "thumbs up, medium skin tone",
    people: ["Michael Rodriguez", "Amara Okafor"],
    mine: false,
  },
  { emoji: "👀", label: "eyes", people: ["Daniel Kim"], mine: false },
]

const QUICK_REACTIONS = ["👍", "❤️", "😂", "🎉", "🙏", "👀"]

const TONES = DEFAULT_EMOJI_PICKER_I18N.labels.skinTones

const LUCAS_AVATAR = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" rx="48" fill="#2563eb"/><text x="50%" y="53%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="ui-sans-serif,system-ui,sans-serif" font-size="34" font-weight="600">LM</text></svg>`
)}`

const labelOf = (emoji: EmojiPickerEmoji, tone: SkinTone) =>
  tone > 0 && emoji.skins
    ? `${emoji.label}, ${TONES[tone].toLowerCase()} skin tone`
    : emoji.label

const countOf = (reaction: Reaction) =>
  reaction.people.length + (reaction.mine ? 1 : 0)

function namesOf(reaction: Reaction) {
  const names = reaction.mine ? [...reaction.people, "you"] : reaction.people
  if (names.length === 1) return reaction.mine ? "You" : names[0]
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`
}

function QuickReactions({ reactions }: { reactions: Reaction[] }) {
  const { emojis, skinTone, select } = useEmojiPicker()
  return (
    <div
      role="group"
      aria-label="Quick reactions"
      className="grid auto-cols-(--emoji-picker-cell) grid-flow-col justify-start justify-items-center px-(--emoji-picker-gutter) pt-(--emoji-picker-padding)"
    >
      {QUICK_REACTIONS.map((glyph) => {
        const emoji = findEmoji(emojis, glyph)
        const value = emoji ? getEmojiValue(emoji, skinTone) : glyph
        const mine = reactions.some(
          (reaction) => reaction.mine && reaction.emoji === value
        )
        return (
          <Button
            key={glyph}
            variant={mine ? "secondary" : "ghost"}
            size="icon-sm"
            aria-pressed={mine}
            aria-label={emoji ? labelOf(emoji, skinTone) : glyph}
            disabled={!emoji}
            onClick={() => emoji && select(emoji)}
          >
            <span
              aria-hidden="true"
              className="text-(length:--emoji-picker-emoji) leading-none"
            >
              <EmojiPickerValue value={value} />
            </span>
          </Button>
        )
      })}
    </div>
  )
}

export default function ReUIMessageReactionsDemo() {
  const id = useId()
  const [reactions, setReactions] = useState(INITIAL_REACTIONS)
  const [announcement, setAnnouncement] = useState("")
  const triggerRef = useRef<HTMLButtonElement>(null)

  const toggle = (emoji: string, label: string) => {
    const existing = reactions.find((reaction) => reaction.emoji === emoji)
    const mine = !existing?.mine
    const next = existing
      ? reactions.map((reaction) =>
          reaction.emoji === emoji ? { ...reaction, mine } : reaction
        )
      : [...reactions, { emoji, label, people: [], mine }]
    const kept = next.filter((reaction) => countOf(reaction) > 0)
    setReactions(kept)
    setAnnouncement(
      mine ? `You reacted with ${label}` : `Removed your ${label} reaction`
    )
    if (kept.length < next.length) triggerRef.current?.focus()
  }

  return (
    <Item variant="outline" className="w-full max-w-md">
      <ItemMedia className="self-start">
        <Avatar>
          <AvatarImage src={LUCAS_AVATAR} alt="" />
          <AvatarFallback>LM</AvatarFallback>
        </Avatar>
      </ItemMedia>
      <ItemContent>
        <ItemTitle>
          Lucas Martin
          <span
            aria-hidden="true"
            className="bg-muted-foreground/40 size-1 shrink-0 rounded-full"
          />
          <span className="text-muted-foreground text-xs font-normal">
            10:42 AM
          </span>
        </ItemTitle>
        <p className="text-sm text-pretty">
          Dark mode is live for 10% of workspaces. If error rates hold, everyone
          gets it on Thursday.
        </p>
        <TooltipProvider delayDuration={150}>
          <div className="flex flex-wrap items-center gap-1.5 pt-2">
            {reactions.map((reaction) => {
              const count = countOf(reaction)
              const descriptionId = `${id}-${reaction.emoji}`
              return (
                <Tooltip key={reaction.emoji}>
                  <TooltipTrigger asChild>
                    <Button
                      variant={reaction.mine ? "default" : "secondary"}
                      size="sm"
                      aria-pressed={reaction.mine}
                      aria-label={`${reaction.label}, ${count} ${
                        count === 1 ? "reaction" : "reactions"
                      }`}
                      aria-describedby={descriptionId}
                      onClick={() => toggle(reaction.emoji, reaction.label)}
                    >
                      <span aria-hidden="true" className="text-sm leading-none">
                        {reaction.emoji}
                      </span>
                      <span aria-hidden="true" className="tabular-nums">
                        {count}
                      </span>
                      <span id={descriptionId} hidden>
                        {namesOf(reaction)} reacted with {reaction.label}
                      </span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{namesOf(reaction)}</TooltipContent>
                </Tooltip>
              )
            })}
            <EmojiPicker
              value={null}
              aria-label="Add reaction"
              onEmojiSelect={({ value, emoji, skinTone }) =>
                toggle(value, labelOf(emoji, skinTone))
              }
            >
              <EmojiPickerTrigger
                ref={triggerRef}
                variant="secondary"
                size="icon-sm"
                title="Add reaction"
              >
                <SmilePlusIcon aria-hidden="true" />
              </EmojiPickerTrigger>
              <EmojiPickerContent side="bottom" align="end" sideOffset={12}>
                <QuickReactions reactions={reactions} />
                <EmojiPickerHeader>
                  <EmojiPickerSearch />
                </EmojiPickerHeader>
                <EmojiPickerCategories />
                <EmojiPickerList />
                <EmojiPickerFooter>
                  <EmojiPickerPreview />
                  <EmojiPickerSkinTone />
                </EmojiPickerFooter>
              </EmojiPickerContent>
            </EmojiPicker>
          </div>
        </TooltipProvider>
        <p role="status" className="sr-only">
          {announcement}
        </p>
      </ItemContent>
    </Item>
  )
}
