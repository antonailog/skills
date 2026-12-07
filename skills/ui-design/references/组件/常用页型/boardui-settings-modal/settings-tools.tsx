import { useState, type ReactNode } from "react"
import { RiAddLine, RiMoreFill } from "@remixicon/react"

import { cn } from "@/lib/utils"
import {
  Button,
  ChevronUpDownSmall,
  Chip,
  Dropdown,
  DropdownGroup,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
  PillTab,
  PillTabList,
  Switch,
} from "./boardui-primitives"
import {
  SettingsCard,
  SettingsRow,
  SettingsSectionLabel,
} from "./settings-rows"

type ServerStatus = "connected" | "error"

interface McpServer {
  id: string
  name: string
  initial: string
  tileClass: string
  status: ServerStatus
  summary?: string
  tools?: string[]
}

const SERVERS: Record<string, McpServer> = {
  astro: {
    id: "astro",
    name: "astro",
    initial: "A",
    tileClass: "bg-(--bui-bg-tertiary) text-(--bui-text-secondary)",
    status: "error",
  },
  figma: {
    id: "figma",
    name: "Figma",
    initial: "F",
    tileClass: "bg-pink-200 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
    status: "connected",
    summary: "26 tools, 1 prompts, 104 resources enabled",
    tools: [
      "get_design_context",
      "get_metadata",
      "get_screenshot",
      "get_variable_defs",
      "create_new_file",
    ],
  },
  paper: {
    id: "paper",
    name: "paper",
    initial: "P",
    tileClass: "bg-blue-200 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    status: "error",
  },
  posthog: {
    id: "posthog",
    name: "posthog",
    initial: "P",
    tileClass: "bg-amber-200 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    status: "connected",
    summary: "521 tools, 173 resources enabled",
    tools: [
      "query_insights",
      "list_dashboards",
      "capture_event",
      "feature_flags",
      "session_recordings",
    ],
  },
  vercel: {
    id: "vercel",
    name: "vercel",
    initial: "V",
    tileClass: "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950",
    status: "connected",
    summary: "30 tools, 13 prompts enabled",
    tools: [
      "list_deployments",
      "get_build_logs",
      "promote_deployment",
      "env_variables",
    ],
  },
}

const SCOPES: { id: string; label: string; servers: McpServer[] }[] = [
  { id: "home", label: "Home", servers: [SERVERS.astro, SERVERS.figma] },
  { id: "boardui", label: "boardui", servers: [SERVERS.figma, SERVERS.vercel] },
  { id: "iospoke", label: "iospoke", servers: [SERVERS.astro] },
  { id: "mideo", label: "mideo", servers: [SERVERS.posthog] },
  { id: "bereal", label: "BeReal Task", servers: [SERVERS.figma] },
  { id: "poke", label: "poke-1", servers: [] },
  { id: "cloud", label: "Cloud", servers: [SERVERS.vercel, SERVERS.posthog] },
]

const PLUGIN_SERVERS: McpServer[] = [
  SERVERS.paper,
  SERVERS.posthog,
  SERVERS.vercel,
]

function ServerTile({ server }: { server: McpServer }) {
  return (
    <span className="relative flex size-8 shrink-0 items-center justify-center rounded-lg">
      <span
        className={cn(
          "flex size-8 items-center justify-center rounded-lg text-[13px] font-medium",
          server.tileClass
        )}
      >
        {server.initial}
      </span>
      <span
        aria-hidden
        className={cn(
          "absolute -bottom-0.5 -start-0.5 size-2.5 rounded-full ring-2 ring-(--bui-bg-secondary)",
          server.status === "connected" ? "bg-green-500" : "bg-red-600"
        )}
      />
    </span>
  )
}

function ServerMenu({ name }: { name: string }) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <Dropdown isOpen={isOpen} onOpenChange={setIsOpen}>
      <DropdownTrigger
        aria-label={`Actions for ${name}`}
        className={cn(
          "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md",
          "text-(--bui-icon-secondary) transition-colors duration-150 outline-none",
          "hover:bg-(--bui-bg-secondary-hover) focus-visible:ring-2 focus-visible:ring-(--bui-focus-ring)",
          isOpen && "bg-(--bui-bg-secondary-hover)"
        )}
      >
        <RiMoreFill className="size-4 shrink-0" aria-hidden />
      </DropdownTrigger>
      <DropdownPopover
        aria-label={`Actions for ${name}`}
        placement="bottom end"
        className="w-[172px] p-1.5"
      >
        <DropdownGroup>
          {["Show output", "Refresh tools", "Remove server"].map((label) => (
            <DropdownItem
              key={label}
              onSelect={() => setIsOpen(false)}
              className="px-2 py-1.5"
            >
              <span className="truncate text-[13px] font-medium whitespace-nowrap text-(--bui-text-primary)">
                {label}
              </span>
            </DropdownItem>
          ))}
        </DropdownGroup>
      </DropdownPopover>
    </Dropdown>
  )
}

function InlineAction({
  children,
  onClick,
}: {
  children: ReactNode
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-sm text-[12px] whitespace-nowrap text-(--bui-text-tertiary)",
        "transition-colors duration-150 outline-none",
        "hover:text-(--bui-text-secondary) focus-visible:ring-2 focus-visible:ring-(--bui-focus-ring)"
      )}
    >
      {children}
    </button>
  )
}

function ServerRow({ server }: { server: McpServer }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div className="border-b border-(--bui-separator) py-2.5 pe-2.5 last:border-b-0">
      <div className="flex w-full items-center gap-2.5">
        <ServerTile server={server} />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-baseline gap-2">
            <p className="text-[14px] font-medium whitespace-nowrap text-(--bui-text-primary)">
              {server.name}
            </p>
            <InlineAction>Logout</InlineAction>
          </div>
          {server.status === "connected" ? (
            <div className="flex items-center gap-1">
              <p className="truncate text-[13px] text-(--bui-text-secondary)">
                {server.summary}
              </p>
              {server.tools && (
                <button
                  type="button"
                  aria-label={`${expanded ? "Hide" : "Show"} ${server.name} tools`}
                  aria-expanded={expanded}
                  onClick={() => setExpanded((v) => !v)}
                  className={cn(
                    "flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-xs",
                    "text-(--bui-icon-tertiary) transition-colors duration-150 outline-none",
                    "hover:text-(--bui-icon-secondary) focus-visible:ring-2 focus-visible:ring-(--bui-focus-ring)"
                  )}
                >
                  <ChevronUpDownSmall className="size-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <p className="text-[13px] whitespace-nowrap text-(--bui-text-secondary)">
                Error
              </p>
              <span className="text-[13px] text-(--bui-text-tertiary)">–</span>
              <InlineAction>Show Output</InlineAction>
            </div>
          )}
        </div>
        <ServerMenu name={server.name} />
      </div>

      {server.tools && (
        <div
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
            expanded
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0"
          )}
        >
          <div className="overflow-hidden">
            <div className="flex flex-wrap gap-1.5 pt-2 ps-[42px]">
              {server.tools.map((tool) => (
                <Chip key={tool} variant="caption" color="soft">
                  {tool}
                </Chip>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function NewServerRow({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group flex w-full cursor-pointer items-center gap-2.5 py-2.5 pe-2.5 text-start",
        "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--bui-focus-ring)"
      )}
    >
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-lg bg-(--bui-bg-tertiary)",
          "transition-colors duration-150 group-hover:bg-(--bui-bg-tertiary-hover)"
        )}
      >
        <RiAddLine
          className="size-5 shrink-0 text-(--bui-icon-secondary)"
          aria-hidden
        />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-[14px] font-medium whitespace-nowrap text-(--bui-text-primary)">
          New MCP Server
        </span>
        <span className="text-[13px] whitespace-nowrap text-(--bui-text-secondary)">
          Add a Custom MCP Server
        </span>
      </span>
    </button>
  )
}

export function SettingsTools({ onSaved }: { onSaved?: () => void }) {
  const [scopeId, setScopeId] = useState("home")
  const [waitForAuth, setWaitForAuth] = useState(true)
  const scope = SCOPES.find((s) => s.id === scopeId) ?? SCOPES[0]

  return (
    <div className="flex w-full flex-col gap-6">
      <PillTabList
        aria-label="Project scope"
        className="-mx-1 flex w-[calc(100%+8px)] overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {SCOPES.map((s) => (
          <PillTab
            key={s.id}
            variant="gray"
            isSelected={s.id === scopeId}
            onSelect={() => setScopeId(s.id)}
          >
            {s.label}
          </PillTab>
        ))}
      </PillTabList>

      <div className="flex w-full flex-col gap-2">
        <SettingsSectionLabel className="px-2">
          Authentication
        </SettingsSectionLabel>
        <SettingsCard>
          <SettingsRow
            label="Wait for MCP Authentication"
            description="Wait indefinitely to authenticate when prompted. When off, skip authentication prompts after 30 seconds."
          >
            <Switch
              isSelected={waitForAuth}
              onChange={(val) => {
                setWaitForAuth(val)
                onSaved?.()
              }}
              aria-label="Wait for MCP authentication"
            />
          </SettingsRow>
        </SettingsCard>
      </div>

      <div className="flex w-full flex-col gap-2">
        <div className="flex w-full flex-col gap-0.5">
          <SettingsSectionLabel className="px-2">
            {scope.label} MCP Servers
          </SettingsSectionLabel>
          <p className="w-full px-2 text-[12px] text-(--bui-text-tertiary)">
            Servers available from {scope.label}.
          </p>
        </div>
        <SettingsCard>
          {scope.servers.map((server) => (
            <ServerRow key={server.id} server={server} />
          ))}
          <NewServerRow onClick={onSaved} />
        </SettingsCard>
      </div>

      <div className="flex w-full flex-col gap-2">
        <div className="flex w-full items-end justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <SettingsSectionLabel className="px-2">
              Team MCP Servers
            </SettingsSectionLabel>
            <p className="w-full px-2 text-[12px] text-(--bui-text-tertiary)">
              Configured in the dashboard
            </p>
          </div>
          <Button
            variant="secondary"
            size="small"
            className="shrink-0"
            onClick={onSaved}
          >
            Manage
          </Button>
        </div>
        <div className="flex w-full flex-col items-center gap-3 rounded-2xl bg-(--bui-bg-secondary) px-6 py-8">
          <div className="flex flex-col items-center gap-1 text-center">
            <p className="text-[14px] font-medium text-(--bui-text-primary)">
              No Team MCP Servers
            </p>
            <p className="max-w-[360px] text-[13px] text-(--bui-text-secondary)">
              Configure MCP servers in the dashboard to make them available in
              BoardUI on desktop and in the cloud.
            </p>
          </div>
          <Button variant="secondary" size="small" onClick={onSaved}>
            Configure Team MCP Servers
          </Button>
        </div>
      </div>

      <div className="flex w-full flex-col gap-2">
        <SettingsSectionLabel className="px-2">
          Plugin MCP Servers
        </SettingsSectionLabel>
        <SettingsCard>
          {PLUGIN_SERVERS.map((server) => (
            <ServerRow key={server.id} server={server} />
          ))}
        </SettingsCard>
      </div>
    </div>
  )
}
