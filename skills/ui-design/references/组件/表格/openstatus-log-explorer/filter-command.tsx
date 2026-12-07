import * as React from "react"
import { Command as CommandPrimitive } from "cmdk"
import { LoaderCircle, Search, X } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/ui/command"
import { Kbd } from "@/ui/kbd"
import { Separator } from "@/ui/separator"

import {
  ALL_LEVELS,
  ALL_METHODS,
  ALL_REGIONS,
  ALL_STATUSES,
  parseCommandToFilters,
  serializeFiltersToCommand,
  type LogFilters,
} from "./data"

const FIELD_HINTS: { key: string; hint: string; samples: string[] }[] = [
  { key: "level", hint: "[success] [warning] [error]", samples: ALL_LEVELS },
  { key: "regions", hint: "[iad] [ams] [fra] [gru] [hkg] [syd]", samples: [...ALL_REGIONS] },
  { key: "status", hint: "[200] [404] [429] [500] [503]", samples: ALL_STATUSES.map(String) },
  { key: "method", hint: "[GET] [POST] [PUT] [DELETE]", samples: ALL_METHODS },
  { key: "latency", hint: "[0 - 2500]", samples: ["0-300", "300-1000", "1000-2500"] },
  { key: "host", hint: "[api.openstatus.dev]", samples: ["api.openstatus.dev", "edge.openstatus.dev"] },
]

export function FilterCommandBar({
  filters,
  isLoading,
  onApplyFilters,
}: {
  filters: LogFilters
  isLoading: boolean
  onApplyFilters: (next: LogFilters) => void
}) {
  const [open, setOpen] = React.useState(false)
  const [inputValue, setInputValue] = React.useState("")
  const [history, setHistory] = React.useState<string[]>([
    "level:error regions:ams,fra",
    "status:429,503 latency:300-2000",
  ])
  const inputRef = React.useRef<HTMLInputElement>(null)

  const serialized = React.useMemo(
    () => serializeFiltersToCommand(filters),
    [filters]
  )

  React.useEffect(() => {
    if (!open) {
      setInputValue(serialized)
    }
  }, [serialized, open])

  const commitCommand = (raw: string) => {
    const trimmed = raw.trim()
    onApplyFilters(parseCommandToFilters(trimmed, filters.timeRange))
    if (trimmed) {
      setHistory((prev) => [trimmed, ...prev.filter((h) => h !== trimmed)].slice(0, 5))
    }
    setOpen(false)
  }

  const lastWord = inputValue.split(/\s+/).pop() ?? ""
  const activeFieldKey = lastWord.includes(":")
    ? lastWord.slice(0, lastWord.indexOf(":")).toLowerCase()
    : null
  const activeFieldHint = FIELD_HINTS.find((f) => f.key === activeFieldKey)

  return (
    <div className="relative">
      {!open ? (
        <button
          type="button"
          onClick={() => {
            setOpen(true)
            setTimeout(() => inputRef.current?.focus(), 0)
          }}
          className="flex h-9 w-full cursor-pointer items-center justify-start gap-2 rounded-md border border-input bg-background px-3 text-sm text-muted-foreground shadow-xs transition-colors hover:bg-accent/40"
        >
          {isLoading ? (
            <LoaderCircle className="size-4 shrink-0 animate-spin opacity-60" />
          ) : (
            <Search className="size-4 shrink-0 opacity-60" />
          )}
          <span className="flex-1 truncate text-left">
            {serialized ? (
              <span className="font-mono text-xs text-foreground">
                {serialized}
              </span>
            ) : (
              <span>Search data table (e.g. level:error regions:ams)...</span>
            )}
          </span>
          <Kbd className="ml-auto text-[11px] text-muted-foreground">
            <span>⌘</span>
            <span className="ml-0.5">K</span>
          </Kbd>
        </button>
      ) : (
        <Command
          shouldFilter={false}
          className="overflow-visible border-none bg-transparent p-0 shadow-none"
        >
          <div className="flex h-9 w-full items-center gap-2 rounded-md border border-ring bg-background px-3 ring-2 ring-ring/30">
            <Search className="size-4 shrink-0 opacity-60" />
            <CommandPrimitive.Input
              ref={inputRef}
              value={inputValue}
              onValueChange={setInputValue}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault()
                  setOpen(false)
                } else if (e.key === "Enter") {
                  e.preventDefault()
                  commitCommand(inputValue)
                }
              }}
              onBlur={() => {
                commitCommand(inputValue)
              }}
              placeholder="Type filter syntax: level:error regions:ams,fra latency:200-1500"
              className="flex h-full w-full bg-transparent font-mono text-xs text-foreground outline-none placeholder:font-sans placeholder:text-muted-foreground"
            />
            {inputValue && (
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault()
                  setInputValue("")
                  onApplyFilters(parseCommandToFilters("", filters.timeRange))
                }}
                aria-label="Clear query"
                className="cursor-pointer rounded p-0.5 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <div className="absolute top-10 left-0 z-40 w-full overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-lg">
            <CommandList className="max-h-[240px]">
              {activeFieldHint ? (
                <CommandGroup heading={`Query · ${activeFieldHint.key}`}>
                  {activeFieldHint.samples.map((sample) => (
                    <CommandItem
                      key={sample}
                      value={`${activeFieldHint.key}:${sample}`}
                      onMouseDown={(e) => {
                        e.preventDefault()
                        const parts = inputValue.split(/\s+/)
                        parts[parts.length - 1] = `${activeFieldHint.key}:${sample}`
                        const next = `${parts.join(" ")} `
                        setInputValue(next)
                        onApplyFilters(parseCommandToFilters(next, filters.timeRange))
                      }}
                    >
                      <span className="font-mono text-xs">
                        {activeFieldHint.key}:{sample}
                      </span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              ) : (
                <CommandGroup heading="Filter Fields">
                  {FIELD_HINTS.map((field) => (
                    <CommandItem
                      key={field.key}
                      value={field.key}
                      onMouseDown={(e) => {
                        e.preventDefault()
                        const prefix = inputValue.trim()
                          ? `${inputValue.trim()} `
                          : ""
                        setInputValue(`${prefix}${field.key}:`)
                      }}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="font-mono text-xs font-medium">
                        {field.key}:
                      </span>
                      <span className="truncate font-mono text-[11px] text-muted-foreground">
                        {field.hint}
                      </span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}

              {history.length > 0 && (
                <>
                  <CommandSeparator />
                  <CommandGroup heading="Recent Searches">
                    {history.map((item) => (
                      <CommandItem
                        key={item}
                        value={`history:${item}`}
                        onMouseDown={(e) => {
                          e.preventDefault()
                          setInputValue(item)
                          commitCommand(item)
                        }}
                        className="flex items-center justify-between"
                      >
                        <span className="truncate font-mono text-xs">{item}</span>
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            setHistory((prev) => prev.filter((h) => h !== item))
                          }}
                          className="cursor-pointer rounded p-0.5 text-muted-foreground hover:text-foreground"
                        >
                          <X className="size-3" />
                        </button>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </>
              )}
              <CommandEmpty>Press Enter to apply filter query.</CommandEmpty>
            </CommandList>

            <div className="flex flex-wrap items-center gap-3 border-t bg-accent/40 px-2.5 py-1.5 text-[11px] text-muted-foreground">
              <span>
                <Kbd className="text-[10px]">Enter</Kbd> apply
              </span>
              <span>
                <Kbd className="text-[10px]">Esc</Kbd> close
              </span>
              <Separator orientation="vertical" className="h-3" />
              <span>
                Union: <Kbd className="text-[10px]">regions:ams,fra</Kbd>
              </span>
              <span>
                Range: <Kbd className="text-[10px]">latency:100-900</Kbd>
              </span>
            </div>
          </div>
        </Command>
      )}
    </div>
  )
}
