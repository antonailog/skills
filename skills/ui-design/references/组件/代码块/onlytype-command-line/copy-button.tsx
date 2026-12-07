// 摘自 0nlyType ui/source.tsx（https://thedirectors.agency/ui/r/source.json，MIT）：命令行只用到 CopyButton，Source 本体（依赖 sugar-high）没带
import * as React from "react"

import { cn } from "@/lib/utils"
import { roll } from "./roll"
import { Button } from "./button"

type CopyButtonProps = React.ComponentProps<typeof Button> & {
  text: string
  /** Called once the text is on the clipboard. */
  onCopied?: () => void
}

/** Copy keeps its name through the flow: Copy, then Copied. */
function CopyButton({ text, onCopied, variant = "quiet", className, ...props }: CopyButtonProps) {
  const label = React.useRef<HTMLSpanElement>(null)
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  React.useEffect(() => () => clearTimeout(timer.current), [])

  const show = (next: boolean) => {
    if (label.current) roll(label.current, () => setCopied(next), "0.5em", next ? 1 : -1)
    else setCopied(next)
  }

  return (
    <Button
      variant={variant}
      data-slot="source-copy"
      className={cn("onlytype-command-line-source-copy", className)}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
        } catch {
          return // the browser refused; the label stays "Copy", which is true
        }
        onCopied?.()
        show(true)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => show(false), 1800)
      }}
      {...props}
    >
      <span className="onlytype-command-line-source-copy-word">
        <span ref={label} aria-live="polite">
          {copied ? "Copied" : "Copy"}
        </span>
        {/* The room for the longer word, so Copied never moves what stands beside the button. */}
        <span aria-hidden="true">Copied</span>
      </span>
    </Button>
  )
}

export { CopyButton, type CopyButtonProps }
