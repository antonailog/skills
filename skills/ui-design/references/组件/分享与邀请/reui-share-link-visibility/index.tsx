// 来源：https://reui.io/components/input-group（keenthemes/reui · c-input-group-40），许可证 MIT
// 移植：将 IconPlaceholder 替换为原作指定的 lucide-react 图标，DropdownMenu 改为非模态并 portal 至 Demo 容器内，补充复制链接后的 Check 反馈态。
import * as React from "react"
import { CheckIcon, ChevronDownIcon, CopyIcon, LinkIcon } from "lucide-react"
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/ui/input-group"

const visibilityOptions = ["Private", "Team", "Public"] as const
type Visibility = (typeof visibilityOptions)[number]

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement("textarea")
    textarea.value = text
    textarea.setAttribute("readonly", "")
    textarea.style.cssText =
      "position:fixed;top:0;left:0;opacity:0;pointer-events:none"
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand("copy")
    textarea.remove()
    return ok
  } catch {
    return false
  }
}

export function ShareLinkVisibility({
  defaultUrl = "agentflow.ai/runbooks/q2-review",
}: {
  defaultUrl?: string
}) {
  const [visibility, setVisibility] = React.useState<Visibility>(
    visibilityOptions[0]
  )
  const [url, setUrl] = React.useState(defaultUrl)
  const [copied, setCopied] = React.useState(false)
  const [portalContainer, setPortalContainer] =
    React.useState<HTMLDivElement | null>(null)
  const timerRef = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const handleCopy = async () => {
    const ok = await copyToClipboard(url)
    if (ok) {
      setCopied(true)
      window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => setCopied(false), 1800)
    }
  }

  return (
    <div
      ref={setPortalContainer}
      data-slot="field"
      className="relative flex w-full max-w-sm flex-col gap-2"
    >
      <InputGroup className="bg-background">
        <InputGroupAddon align="inline-start">
          <LinkIcon className="size-4 opacity-60" aria-hidden="true" />
        </InputGroupAddon>

        <InputGroupInput
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          aria-label="Share link"
        />

        <InputGroupAddon align="inline-end" className="gap-1">
          <DropdownMenuPrimitive.Root modal={false}>
            <DropdownMenuPrimitive.Trigger asChild>
              <InputGroupButton
                variant="ghost"
                size="xs"
                className="gap-1.5"
                aria-label="Select visibility"
              >
                {visibility}
                <ChevronDownIcon
                  className="size-3 opacity-60"
                  aria-hidden="true"
                />
              </InputGroupButton>
            </DropdownMenuPrimitive.Trigger>
            <DropdownMenuPrimitive.Portal
              container={portalContainer ?? undefined}
            >
              <DropdownMenuPrimitive.Content
                align="end"
                sideOffset={4}
                className={cn(
                  "z-50 w-28 origin-(--radix-dropdown-menu-content-transform-origin) overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md",
                  "data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2",
                  "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
                  "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
                )}
              >
                <DropdownMenuPrimitive.Group>
                  {visibilityOptions.map((item) => (
                    <DropdownMenuPrimitive.Item
                      key={item}
                      onSelect={() => setVisibility(item)}
                      className="relative flex cursor-default items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground"
                    >
                      <span>{item}</span>
                      {item === visibility && (
                        <CheckIcon className="size-3.5 text-muted-foreground" />
                      )}
                    </DropdownMenuPrimitive.Item>
                  ))}
                </DropdownMenuPrimitive.Group>
              </DropdownMenuPrimitive.Content>
            </DropdownMenuPrimitive.Portal>
          </DropdownMenuPrimitive.Root>

          <InputGroupButton
            variant="ghost"
            size="icon-xs"
            aria-label={copied ? "Link copied" : "Copy link"}
            onClick={handleCopy}
          >
            {copied ? (
              <CheckIcon
                className="size-3.5 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
            ) : (
              <CopyIcon className="size-3.5" aria-hidden="true" />
            )}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

export default function ReuiShareLinkVisibilityDemo() {
  return (
    <div className="flex min-h-[180px] w-full items-center justify-center px-4 py-8">
      <ShareLinkVisibility />
    </div>
  )
}
