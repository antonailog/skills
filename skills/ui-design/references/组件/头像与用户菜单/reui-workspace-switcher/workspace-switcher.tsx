"use client"

import { type ReactNode, useState } from "react"
import { Check, ChevronsUpDown, Plus, Settings } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar"
import { Button } from "@/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu"
import { AnthropicBlack, AnthropicWhite, ClaudeAiIcon } from "./brand-svgs"

export interface Workspace {
  id: string
  name: string
  plan: string
  avatar?: string
  logo?: ReactNode
  logoDark?: ReactNode
}

const ALEX_AVATAR_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="32" fill="#0f172a"/>
    <circle cx="32" cy="24" r="11" fill="#38bdf8" fill-opacity="0.85"/>
    <path d="M14 55c3-11 11-16 18-16s15 5 18 16" fill="#38bdf8" fill-opacity="0.85"/>
  </svg>`
)}`

export const DEFAULT_REUI_WORKSPACES: Workspace[] = [
  {
    id: "1",
    name: "Anthropic",
    plan: "Enterprise",
    logo: <AnthropicBlack className="size-4 shrink-0" />,
    logoDark: <AnthropicWhite className="size-4 shrink-0" />,
  },
  {
    id: "2",
    name: "Claude",
    plan: "Pro",
    logo: <ClaudeAiIcon className="size-4 shrink-0" />,
  },
  {
    id: "3",
    name: "Alex Wong",
    plan: "Team",
    avatar: ALEX_AVATAR_SVG,
  },
]

function WorkspaceIcon({ workspace }: { workspace: Workspace }) {
  if (workspace.logoDark) {
    return (
      <>
        <span aria-hidden className="inline-flex items-center dark:hidden">
          {workspace.logo}
        </span>
        <span aria-hidden className="hidden items-center dark:inline-flex">
          {workspace.logoDark}
        </span>
      </>
    )
  }
  if (workspace.logo) {
    return <span aria-hidden className="inline-flex items-center">{workspace.logo}</span>
  }
  if (workspace.avatar) {
    return (
      <Avatar className="size-4">
        <AvatarImage src={workspace.avatar} alt={workspace.name} />
        <AvatarFallback className="text-[9px]">{workspace.name.charAt(0)}</AvatarFallback>
      </Avatar>
    )
  }
  return (
    <Avatar className="size-4">
      <AvatarFallback className="bg-primary/10 text-primary text-[9px] font-semibold">
        {workspace.name.slice(0, 2).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  )
}

export function ReuiWorkspaceSwitcher({
  workspaces = DEFAULT_REUI_WORKSPACES,
  activeWorkspaceId: controlledId,
  onSelectWorkspace,
  onCreateWorkspace,
  onManageWorkspaces,
}: {
  workspaces?: Workspace[]
  activeWorkspaceId?: string
  onSelectWorkspace?: (workspace: Workspace) => void
  onCreateWorkspace?: () => void
  onManageWorkspaces?: () => void
}) {
  const [localId, setLocalId] = useState(workspaces[1]?.id ?? workspaces[0]?.id ?? "1")
  const activeWorkspaceId = controlledId ?? localId
  const activeWorkspace =
    workspaces.find((w) => w.id === activeWorkspaceId) || workspaces[0]

  const handleSelect = (workspace: Workspace) => {
    setLocalId(workspace.id)
    onSelectWorkspace?.(workspace)
  }

  return (
    <div className="flex items-center justify-center">
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="w-52 justify-start">
            <div className="flex min-w-0 items-center gap-1.5">
              <WorkspaceIcon workspace={activeWorkspace} />
              <span className="truncate text-sm font-medium">{activeWorkspace.name}</span>
            </div>

            <ChevronsUpDown
              className="ml-auto size-3.5 shrink-0 opacity-60"
              aria-hidden="true"
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="start" sideOffset={8}>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
            {workspaces.map((workspace) => (
              <DropdownMenuItem
                key={workspace.id}
                className="gap-3"
                onSelect={() => handleSelect(workspace)}
              >
                <WorkspaceIcon workspace={workspace} />

                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium">{workspace.name}</span>
                  <span className="text-muted-foreground text-xs">
                    {workspace.plan}
                  </span>
                </div>

                {activeWorkspaceId === workspace.id && (
                  <Check className="text-primary size-4 shrink-0" aria-hidden="true" />
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem onSelect={() => onCreateWorkspace?.()}>
              <Plus className="size-4" aria-hidden="true" />
              Create Workspace
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onManageWorkspaces?.()}>
              <Settings className="size-4" aria-hidden="true" />
              Manage Workspaces
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
