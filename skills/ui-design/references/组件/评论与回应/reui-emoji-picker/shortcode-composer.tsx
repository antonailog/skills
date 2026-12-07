"use client"

import { useEffect, useId, useRef, useState, type FormEvent } from "react"
import { SendIcon } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar"
import { Button } from "@/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/ui/input-group"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./card"
import {
  EmojiPicker,
  EmojiPickerContent,
  EmojiPickerTrigger,
  getEmojiValue,
  searchEmojis,
  useEmojiPickerData,
  type EmojiPickerEmoji,
} from "./emoji-picker"
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "./item"

type Author = { name: string; initials: string; avatar: string }
type Comment = { id: string; author: Author; time: string; text: string }

function avatarSvg(initials: string, bg: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" rx="48" fill="${bg}"/><text x="50%" y="53%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="ui-sans-serif,system-ui,sans-serif" font-size="34" font-weight="600">${initials}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const PRIYA: Author = {
  name: "Priya Shah",
  initials: "PS",
  avatar: avatarSvg("PS", "#7c3aed"),
}
const LUCAS: Author = {
  name: "Lucas Martin",
  initials: "LM",
  avatar: avatarSvg("LM", "#2563eb"),
}
const ME: Author = {
  name: "Mira Stone",
  initials: "MS",
  avatar: avatarSvg("MS", "#059669"),
}

const THREAD: Comment[] = [
  {
    id: "c1",
    author: PRIYA,
    time: "10:12 AM",
    text: "Moved the promo code field under the total and tightened the order summary. Ready for another look.",
  },
  {
    id: "c2",
    author: LUCAS,
    time: "10:20 AM",
    text: "Pay button stays above the fold on the smallest phones now.",
  },
]

const DRAFT = "So much cleaner now :fire"

const TOKEN = /(?:^|\s):([\p{L}\p{N}_+-]{2,})$/u
const TAIL = /^[\p{L}\p{N}_+-]*/u
const FINISHED = /:([a-z0-9_+-]+):$/

const shortcodeOf = (emoji: EmojiPickerEmoji) =>
  `:${emoji.shortcodes[0] ?? emoji.label.replace(/\s+/g, "_")}:`

const sentenceCase = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1)

export function ShortcodeComposerPattern() {
  const id = useId()
  const { data } = useEmojiPickerData()
  const [comments, setComments] = useState(THREAD)
  const [text, setText] = useState(DRAFT)
  const [caret, setCaret] = useState(DRAFT.length)
  const [highlight, setHighlight] = useState(0)
  const [dismissed, setDismissed] = useState<string | null>(null)
  const fieldRef = useRef<HTMLInputElement>(null)
  const empty = !text.trim()

  useEffect(() => {
    fieldRef.current?.setSelectionRange(DRAFT.length, DRAFT.length)
  }, [])

  const token = TOKEN.exec(text.slice(0, caret))?.[1] ?? null
  const suggestions =
    token && data && token !== dismissed
      ? searchEmojis(data.emojis, token, { limit: 5 })
      : []
  const active = suggestions[Math.min(highlight, suggestions.length - 1)]
  const open = suggestions.length > 0

  const place = (next: string, position: number) => {
    setText(next)
    setCaret(position)
    setHighlight(0)
    fieldRef.current?.focus()
    requestAnimationFrame(() =>
      fieldRef.current?.setSelectionRange(position, position)
    )
  }

  const accept = (emoji: EmojiPickerEmoji) => {
    if (!token) return
    const from = caret - token.length - 1
    const to = caret + (TAIL.exec(text.slice(caret))?.[0].length ?? 0)
    const rest = text.slice(to)
    const value = getEmojiValue(emoji)
    const insert = /^\s/.test(rest) ? value : `${value} `
    place(text.slice(0, from) + insert + rest, from + value.length + 1)
  }

  const insert = (value: string) => {
    const field = fieldRef.current
    if (!field) return
    const start = field.selectionStart ?? text.length
    const end = field.selectionEnd ?? start
    const next = text.slice(0, start) + value + text.slice(end)
    field.value = next
    field.setSelectionRange(start + value.length, start + value.length)
    setText(next)
    setCaret(start + value.length)
  }

  const post = (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault()
    if (empty) {
      fieldRef.current?.focus()
      return
    }
    setComments([
      ...comments,
      {
        id: `c${comments.length + 1}`,
        author: ME,
        time: "Just now",
        text: text.trim(),
      },
    ])
    setDismissed(null)
    place("", 0)
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Mobile checkout</CardTitle>
        <CardDescription>Design review</CardDescription>
      </CardHeader>
      <CardContent>
        <div role="log" aria-label="Comments" className="flex flex-col gap-4">
          {comments.map((comment) => (
            <div key={comment.id} className="flex gap-3">
              <Avatar>
                <AvatarImage src={comment.author.avatar} alt="" />
                <AvatarFallback>{comment.author.initials}</AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-center gap-2 text-sm font-medium">
                  {comment.author.name}
                  <span
                    aria-hidden="true"
                    className="bg-muted-foreground/40 size-1 shrink-0 rounded-full"
                  />
                  <span className="text-muted-foreground text-xs font-normal">
                    {comment.time}
                  </span>
                </div>
                <p className="text-sm text-pretty wrap-break-word">
                  {comment.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter>
        <form onSubmit={post} className="flex w-full flex-col gap-2">
          <p role="status" className="sr-only">
            {open
              ? `${suggestions.length} emoji suggestion${suggestions.length === 1 ? "" : "s"}`
              : ""}
          </p>
          <InputGroup>
            <InputGroupInput
              ref={fieldRef}
              value={text}
              role="combobox"
              aria-expanded={open}
              aria-controls={open ? `${id}-list` : undefined}
              aria-activedescendant={active ? `${id}-${active.id}` : undefined}
              aria-autocomplete="list"
              aria-label="Add a comment"
              placeholder="Add a comment (try :rocket or :fire)"
              onChange={(event) => {
                const value = event.target.value
                const position = event.target.selectionStart ?? value.length
                setText(value)
                setCaret(position)
                setHighlight(0)
                setDismissed(null)
                const finished = FINISHED.exec(value.slice(0, position))
                const match =
                  finished &&
                  data?.emojis.find((emoji) =>
                    emoji.shortcodes.includes(finished[1])
                  )
                if (finished && match) {
                  const head =
                    value.slice(0, position - finished[0].length) +
                    getEmojiValue(match)
                  place(head + value.slice(position), head.length)
                }
              }}
              onSelect={(event) =>
                setCaret(event.currentTarget.selectionEnd ?? 0)
              }
              onBlur={() => setDismissed(token)}
              onFocus={() => setDismissed(null)}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing) return
                if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                  event.preventDefault()
                  post()
                  return
                }
                if (!active) return
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault()
                  const step = event.key === "ArrowDown" ? 1 : -1
                  setHighlight(
                    (suggestions.indexOf(active) + step + suggestions.length) %
                      suggestions.length
                  )
                } else if (
                  event.key === "Enter" ||
                  (event.key === "Tab" && !event.shiftKey)
                ) {
                  event.preventDefault()
                  accept(active)
                } else if (event.key === "Escape") {
                  event.preventDefault()
                  setDismissed(token)
                }
              }}
            />
            <InputGroupAddon align="inline-end">
              <EmojiPicker
                value={null}
                aria-label="Add emoji"
                onOpenChange={(next) => next && setDismissed(token)}
                onEmojiSelect={({ value }) => insert(value)}
              >
                <EmojiPickerTrigger variant="ghost" size="icon-sm" />
                <EmojiPickerContent
                  side="top"
                  align="end"
                  returnFocus={fieldRef}
                />
              </EmojiPicker>
              <Button
                type="submit"
                variant={empty ? "ghost" : "default"}
                size="icon-sm"
                aria-label="Post comment"
                aria-disabled={empty}
              >
                <SendIcon aria-hidden="true" />
              </Button>
            </InputGroupAddon>
          </InputGroup>
          {open && (
            <div
              id={`${id}-list`}
              role="listbox"
              aria-label="Emoji suggestions"
              className="flex flex-col gap-0.5"
              onPointerDown={(event) => event.preventDefault()}
            >
              {suggestions.map((emoji, index) => (
                <Item
                  key={emoji.id}
                  id={`${id}-${emoji.id}`}
                  role="option"
                  size="xs"
                  variant={emoji === active ? "outline" : "default"}
                  aria-selected={emoji === active}
                  className="cursor-pointer"
                  onPointerMove={() => setHighlight(index)}
                  onClick={() => accept(emoji)}
                >
                  <ItemMedia aria-hidden="true">
                    <span className="text-xl leading-none">{emoji.emoji}</span>
                  </ItemMedia>
                  <ItemContent className="min-w-0">
                    <div className="flex min-w-0 items-baseline justify-between gap-2">
                      <ItemTitle>
                        <span className="truncate">
                          {sentenceCase(emoji.label)}
                        </span>
                      </ItemTitle>
                      <ItemDescription className="shrink-3">
                        <span className="block truncate">
                          {shortcodeOf(emoji)}
                        </span>
                      </ItemDescription>
                    </div>
                  </ItemContent>
                </Item>
              ))}
            </div>
          )}
        </form>
      </CardFooter>
    </Card>
  )
}
