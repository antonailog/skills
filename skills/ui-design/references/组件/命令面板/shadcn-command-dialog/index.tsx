// 来源：https://ui.shadcn.com/docs/components/command（registry new-york-v4：command.json、dialog.json、command-dialog.json 示例），许可证 MIT
// 移植改动：Command / CommandInput 等直接用 @/ui/command（与 registry 原文一致）；CommandDialog 的弹窗改成关在 Demo 框里的 absolute 层
//   （不 portal 到 body、不 fixed、不锁页面滚动、不挂 Radix 的全局 Esc/外部点击监听），类名照 dialog.json 原样保留，进出场动画同原作；
//   原示例在 document 上监听 ⌘J，这里改为只在框内生效的 ⌘K；面板默认打开且首次不抢焦点；条目执行后关闭面板，框底显示「执行了 xxx」。
import * as React from "react"
import { Calculator, Calendar, CreditCard, Settings, Smile, User, XIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/ui/command"
import { CmdFrame } from "./frame"

export default function Demo() {
  const [open, setOpen] = React.useState(true)
  const [ran, setRan] = React.useState<string | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const focusOnOpen = React.useRef(false)

  const show = () => {
    focusOnOpen.current = true
    setOpen(true)
  }

  React.useEffect(() => {
    if (open && focusOnOpen.current) inputRef.current?.focus({ preventScroll: true })
  }, [open])

  const run = (label: string) => () => {
    setRan(label)
    setOpen(false)
  }

  return (
    <CmdFrame open={open} onOpen={show} onClose={() => setOpen(false)} ran={ran}>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput ref={inputRef} placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Suggestions">
            <CommandItem onSelect={run("Calendar")}>
              <Calendar />
              <span>Calendar</span>
            </CommandItem>
            <CommandItem onSelect={run("Search Emoji")}>
              <Smile />
              <span>Search Emoji</span>
            </CommandItem>
            <CommandItem onSelect={run("Calculator")}>
              <Calculator />
              <span>Calculator</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Settings">
            <CommandItem onSelect={run("Profile")}>
              <User />
              <span>Profile</span>
              <CommandShortcut>⌘P</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={run("Billing")}>
              <CreditCard />
              <span>Billing</span>
              <CommandShortcut>⌘B</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={run("Settings")}>
              <Settings />
              <span>Settings</span>
              <CommandShortcut>⌘S</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </CmdFrame>
  )
}

/**
 * shadcn CommandDialog（@/ui/command 里的同名组件）在框内的版本：
 * 结构与类名同 registry 原文，Dialog 的 fixed 定位改为相对 Demo 框的 absolute。
 */
function CommandDialog({
  open,
  onOpenChange,
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  className,
  showCloseButton = true,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  description?: string
  children: React.ReactNode
  className?: string
  showCloseButton?: boolean
}) {
  // 关闭时等退场动画播完再卸载（原作由 Radix Presence 负责）
  const [present, setPresent] = React.useState(open)
  if (open && !present) setPresent(true)
  const titleId = React.useId()
  const descId = React.useId()
  if (!present) return null
  const state = open ? "open" : "closed"

  return (
    <>
      <div
        data-slot="dialog-overlay"
        data-state={state}
        onClick={() => onOpenChange(false)}
        className="absolute inset-0 z-50 bg-black/50 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
      />
      <div
        role="dialog"
        aria-labelledby={titleId}
        aria-describedby={descId}
        data-slot="dialog-content"
        data-state={state}
        onAnimationEnd={(e) => {
          if (!open && e.target === e.currentTarget) setPresent(false)
        }}
        className={cn(
          "absolute top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border bg-background p-6 shadow-lg duration-200 outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 sm:max-w-lg",
          "overflow-hidden p-0",
          className
        )}
      >
        <div data-slot="dialog-header" className="sr-only">
          <h2 id={titleId}>{title}</h2>
          <p id={descId}>{description}</p>
        </div>
        <Command className="**:data-[slot=command-input-wrapper]:h-12 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group]]:px-2 [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-input-wrapper]_svg]:h-5 [&_[cmdk-input-wrapper]_svg]:w-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5">
          {children}
        </Command>
        {showCloseButton && (
          <button
            type="button"
            data-slot="dialog-close"
            onClick={() => onOpenChange(false)}
            className="absolute top-4 right-4 rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </button>
        )}
      </div>
    </>
  )
}
