import * as React from "react"
import {
  ChevronRightIcon,
  FileIcon,
  FolderIcon,
  FolderTreeIcon,
  GlobeIcon,
  PanelRightCloseIcon,
  PlusIcon,
  TerminalIcon,
  XIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu"

import {
  MOCK_WORKSPACE_FILE_CONTENT,
  MOCK_WORKSPACE_TREE,
  type WorkspaceFileNode,
} from "./mock-data"

export type ChatSidePanelTool = "files" | "browser" | "terminal"

export type ChatSidePanelTab = {
  id: string
  type: ChatSidePanelTool
}

const TOOL_OPTIONS: {
  tool: ChatSidePanelTool
  label: string
  icon: typeof FolderTreeIcon
}[] = [
  { tool: "files", label: "Files", icon: FolderTreeIcon },
  { tool: "browser", label: "Browser", icon: GlobeIcon },
  { tool: "terminal", label: "Terminal", icon: TerminalIcon },
]

function FileExplorerTreeNode({
  node,
  depth = 0,
  activePath,
  onOpenFile,
}: {
  node: WorkspaceFileNode
  depth?: number
  activePath: string | null
  onOpenFile: (path: string) => void
}) {
  const isFolder = Boolean(node.children?.length)

  if (!isFolder) {
    const active = activePath === node.path
    return (
      <button
        type="button"
        onClick={() => onOpenFile(node.path)}
        className={cn(
          "flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-left text-xs transition-colors",
          active
            ? "bg-muted font-medium text-foreground"
            : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
        )}
      >
        <FileIcon className="size-3.5 shrink-0" />
        <span className="truncate">{node.name}</span>
      </button>
    )
  }

  return (
    <Collapsible defaultOpen={depth < 2}>
      <CollapsibleTrigger className="group flex w-full items-center gap-1 rounded-md px-1.5 py-1 text-left text-xs hover:bg-muted/70">
        <ChevronRightIcon className="size-3 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-90" />
        <FolderIcon className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="truncate font-medium">{node.name}</span>
      </CollapsibleTrigger>
      <CollapsibleContent className="ml-3 flex flex-col gap-0.5 border-l border-border/60 pl-1.5">
        {node.children?.map((child) => (
          <FileExplorerTreeNode
            key={child.path}
            node={child}
            depth={depth + 1}
            activePath={activePath}
            onOpenFile={onOpenFile}
          />
        ))}
      </CollapsibleContent>
    </Collapsible>
  )
}

export function ChatSidePanel({
  tabs,
  activeTabId,
  onClosePanel,
  onOpenToolTab,
  onCloseTab,
  onSelectTab,
}: {
  tabs: ChatSidePanelTab[]
  activeTabId: string | null
  onClosePanel: () => void
  onOpenToolTab: (tool: ChatSidePanelTool) => void
  onCloseTab: (tabId: string) => void
  onSelectTab: (tabId: string) => void
}) {
  const [activeFilePath, setActiveFilePath] = React.useState<string | null>(
    "/workspace/src/lib/money.ts"
  )

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? null

  return (
    <div
      className="flex h-full min-h-0 flex-col bg-muted/15"
      data-slot="chat-side-panel"
    >
      <div className="flex h-12 shrink-0 items-center gap-1 border-b bg-background px-2">
        <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabs.map((tab) => {
            const option = TOOL_OPTIONS.find((o) => o.tool === tab.type)
            const Icon = option?.icon ?? FileIcon
            const isActive = tab.id === activeTabId
            return (
              <div
                key={tab.id}
                className={cn(
                  "group flex max-w-[140px] shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-xs",
                  isActive
                    ? "border-border bg-muted text-foreground"
                    : "border-transparent text-muted-foreground hover:bg-muted/60"
                )}
              >
                <button
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className="flex min-w-0 flex-1 items-center gap-1.5"
                >
                  <Icon className="size-3 shrink-0" />
                  <span className="truncate">{option?.label ?? tab.type}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onCloseTab(tab.id)}
                  aria-label="Close tab"
                  className="rounded-sm p-0.5 opacity-60 hover:bg-background hover:opacity-100"
                >
                  <XIcon className="size-3" />
                </button>
              </div>
            )
          })}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="size-7 shrink-0"
                aria-label="Open new tab"
              >
                <PlusIcon className="size-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-40">
              {TOOL_OPTIONS.map(({ tool, label, icon: Icon }) => (
                <DropdownMenuItem
                  key={tool}
                  onSelect={() => onOpenToolTab(tool)}
                >
                  <Icon className="size-3.5" />
                  {label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Button
          type="button"
          size="icon"
          variant="ghost"
          onClick={onClosePanel}
          aria-label="Close side panel"
          className="size-7 shrink-0"
        >
          <PanelRightCloseIcon className="size-3.5" />
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden">
        {!activeTab ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
            <p className="text-xs text-muted-foreground">
              Open a tool to start exploring the assistant workspace.
            </p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {TOOL_OPTIONS.map(({ tool, label, icon: Icon }) => (
                <Button
                  key={tool}
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 gap-1.5 text-xs"
                  onClick={() => onOpenToolTab(tool)}
                >
                  <Icon className="size-3.5" />
                  {label}
                </Button>
              ))}
            </div>
          </div>
        ) : activeTab.type === "files" ? (
          <div className="grid h-full min-h-0 grid-cols-[minmax(0,1fr)_168px] divide-x">
            <div className="flex min-h-0 min-w-0 flex-col bg-background/60">
              {activeFilePath ? (
                <>
                  <div className="truncate border-b px-3 py-1.5 font-mono text-[11px] text-muted-foreground">
                    {activeFilePath}
                  </div>
                  {activeFilePath.endsWith(".pdf") ||
                  activeFilePath.endsWith(".docx") ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-1.5 p-4 text-center">
                      <FileIcon className="size-5 text-muted-foreground" />
                      <p className="text-xs font-medium">
                        {activeFilePath.split("/").pop()}
                      </p>
                      <p className="max-w-[200px] text-[11px] text-muted-foreground">
                        Document preview for {activeFilePath.split("/").pop()} —
                        PDF and Word viewers open here.
                      </p>
                    </div>
                  ) : (
                    <pre className="min-h-0 flex-1 overflow-auto p-3 font-mono text-[11px] leading-relaxed text-foreground">
                      {MOCK_WORKSPACE_FILE_CONTENT[activeFilePath] ??
                        `// Placeholder content for ${activeFilePath}`}
                    </pre>
                  )}
                </>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center gap-1.5 p-4 text-center">
                  <FileIcon className="size-5 text-muted-foreground" />
                  <p className="text-xs font-medium">No file selected</p>
                  <p className="text-[11px] text-muted-foreground">
                    Select a file from the tree to preview its contents.
                  </p>
                </div>
              )}
            </div>
            <div className="min-h-0 overflow-y-auto bg-background p-1.5">
              {MOCK_WORKSPACE_TREE.map((node) => (
                <FileExplorerTreeNode
                  key={node.path}
                  node={node}
                  activePath={activeFilePath}
                  onOpenFile={setActiveFilePath}
                />
              ))}
            </div>
          </div>
        ) : activeTab.type === "browser" ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
            <GlobeIcon className="size-6 text-muted-foreground" />
            <p className="text-sm font-medium">Browser</p>
            <p className="max-w-xs text-xs text-muted-foreground">
              Embedded browser sessions render here — navigate URLs, capture
              snapshots, and hand context back to the assistant.
            </p>
          </div>
        ) : (
          <div className="flex h-full flex-col bg-background font-mono text-xs">
            <div className="border-b px-3 py-1.5 text-[11px] text-muted-foreground">
              /workspace — zsh
            </div>
            <div className="flex-1 space-y-1.5 overflow-auto p-3 text-[11px]">
              <p className="text-muted-foreground">
                $ pnpm test -- src/lib/money.test.ts
              </p>
              <p className="text-emerald-600 dark:text-emerald-400">
                PASS src/lib/money.test.ts
              </p>
              <p className="pl-2">✓ formatMinor › keeps cents on 9_140_000</p>
              <p className="pl-2">✓ formatMinor › negative balances</p>
              <p className="pl-2">✓ parseMinor › round-trip 91400.00</p>
              <p className="text-muted-foreground">
                Test Files 1 passed (1) · 3 passed
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
