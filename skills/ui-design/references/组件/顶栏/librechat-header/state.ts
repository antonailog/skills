// 原作从 recoil store、react-query、路由里取的状态，这里集中成 Demo 的本地 context；数据写死
import * as React from "react"
import { Bot } from "lucide-react"
import { IconBrandOpenai } from "@tabler/icons-react"
import { SiAnthropic, SiGooglegemini } from "@icons-pack/react-simple-icons"

type IconType = React.ComponentType<{ className?: string }>

export type Endpoint = {
  value: string
  label: string
  Icon: IconType
  models: string[]
  userKey?: boolean
  isAgents?: boolean
}

export const ENDPOINTS: Endpoint[] = [
  { value: "openAI", label: "OpenAI", Icon: IconBrandOpenai, models: ["gpt-4o", "gpt-4o-mini", "gpt-4.1", "o3-mini"] },
  {
    value: "anthropic",
    label: "Anthropic",
    Icon: SiAnthropic,
    models: ["claude-sonnet-4-5", "claude-opus-4-1", "claude-3-5-haiku"],
    userKey: true,
  },
  { value: "google", label: "Google", Icon: SiGooglegemini, models: ["gemini-2.5-pro", "gemini-2.5-flash"] },
  { value: "agents", label: "My Agents", Icon: Bot, models: ["Research Assistant", "Code Reviewer", "Travel Planner"], isAgents: true },
]

export const endpointOf = (value: string) => ENDPOINTS.find((e) => e.value === value) ?? ENDPOINTS[0]

export type Preset = { id: string; title: string; endpoint: string; model: string }

export type LcState = {
  isSmallScreen: boolean
  navVisible: boolean
  setNavVisible: (v: boolean) => void
  isNewChat: boolean
  newChat: () => void
  selected: { endpoint: string; model: string }
  selectModel: (endpoint: string, model: string) => void
  favorites: string[]
  toggleFavorite: (key: string) => void
  presets: Preset[]
  setPresets: React.Dispatch<React.SetStateAction<Preset[]>>
  defaultPresetId: string | null
  setDefaultPresetId: (id: string | null) => void
  tags: string[]
  convoTags: string[]
  toggleTag: (tag: string) => void
  openNewBookmark: () => void
  isTemporary: boolean
  setIsTemporary: (v: boolean) => void
  addConversation: () => void
  hasSharedLink: boolean
  isPinned: boolean
  setIsPinned: (v: boolean) => void
  openShare: () => void
  openRename: () => void
  openDelete: () => void
  archive: () => void
  toast: (message: string) => void
}

export const LcContext = React.createContext<LcState | null>(null)

export function useLc() {
  const ctx = React.useContext(LcContext)
  if (!ctx) throw new Error("useLc must be used within LcContext")
  return ctx
}
