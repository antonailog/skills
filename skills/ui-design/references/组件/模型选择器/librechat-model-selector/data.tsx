// 原作从 librechat.yaml（modelSpecs）、/api/endpoints、/api/models、agents 列表里取的数据，这里写死
import * as React from "react"
import { Bot, Building2 } from "lucide-react"
import { IconBrandOpenai } from "@tabler/icons-react"
import { SiAnthropic, SiGooglegemini, SiOllama } from "@icons-pack/react-simple-icons"

export type IconType = React.ComponentType<{ className?: string }>

/** 图标都是装饰：simple-icons 自带 <title>，不藏起来会混进菜单项的读屏名 */
const decorative = (Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" }>): IconType =>
  function DecorativeIcon({ className }) {
    return <Icon className={className} aria-hidden="true" />
  }
const OpenAIIcon = decorative(IconBrandOpenai)
const AnthropicIcon = decorative(SiAnthropic)
const GeminiIcon = decorative(SiGooglegemini)
const OllamaIcon = decorative(SiOllama)

export type Model = { name: string; isGlobal?: boolean }

export type Endpoint = {
  value: string
  label: string
  Icon: IconType
  hasModels: boolean
  models: Model[]
  /** 需要用户自己填 API Key（行内出现「Set API Key」齿轮） */
  userKey?: boolean
  isAgents?: boolean
  /** agents 端点：模型 id → 显示名 */
  agentNames?: Record<string, string>
  showMarketplace?: boolean
  /** 首次展开子菜单时要先「加载」模型列表（演示 Spinner） */
  lazy?: boolean
}

export type ModelSpec = {
  name: string
  label: string
  description?: string
  /** 等于某个端点的 value 时排进该端点子菜单顶部；其他值组成自定义分组 */
  group?: string
  groupIcon?: IconType
  preset: { endpoint: string; model: string }
}

const range = (prefix: string, names: string[]) => names.map((n) => ({ name: `${prefix}${n}` }))

export const ENDPOINTS: Endpoint[] = [
  {
    value: "openAI",
    label: "OpenAI",
    Icon: OpenAIIcon,
    hasModels: true,
    models: range("", [
      "gpt-5",
      "gpt-5-mini",
      "gpt-4.1",
      "gpt-4.1-mini",
      "gpt-4o",
      "gpt-4o-mini",
      "o3",
      "o4-mini",
      "chatgpt-4o-latest",
    ]),
  },
  {
    value: "anthropic",
    label: "Anthropic",
    Icon: AnthropicIcon,
    hasModels: true,
    userKey: true,
    models: range("", ["claude-opus-4-1", "claude-sonnet-4-5", "claude-haiku-4-5", "claude-3-7-sonnet-latest"]),
  },
  {
    value: "google",
    label: "Google",
    Icon: GeminiIcon,
    hasModels: true,
    models: range("", ["gemini-2.5-pro", "gemini-2.5-flash", "gemini-2.5-flash-lite"]),
  },
  {
    value: "Ollama",
    label: "Ollama",
    Icon: OllamaIcon,
    hasModels: true,
    lazy: true,
    models: range("", ["llama3.3:70b", "qwen3:32b", "deepseek-r1:14b", "mistral-small3.2", "gemma3:27b"]),
  },
  {
    value: "agents",
    label: "My Agents",
    Icon: Bot,
    hasModels: true,
    isAgents: true,
    showMarketplace: true,
    models: [{ name: "agent_research" }, { name: "agent_review", isGlobal: true }, { name: "agent_travel" }],
    agentNames: { agent_research: "Research Assistant", agent_review: "Code Reviewer", agent_travel: "Travel Planner" },
  },
]

export const MODEL_SPECS: ModelSpec[] = [
  {
    name: "deep-research",
    label: "Deep Research",
    description: "GPT-5 with web search and file citations",
    preset: { endpoint: "openAI", model: "gpt-5" },
  },
  {
    name: "writing-partner",
    label: "Writing Partner",
    description: "Claude tuned for editing long-form drafts",
    preset: { endpoint: "anthropic", model: "claude-sonnet-4-5" },
  },
  {
    name: "gpt-5-org",
    label: "GPT-5 (Org default)",
    description: "Company system prompt and file search",
    group: "openAI",
    preset: { endpoint: "openAI", model: "gpt-5" },
  },
  {
    name: "support-bot",
    label: "Support Bot",
    description: "Local Llama with the help-center knowledge base",
    group: "Company Models",
    groupIcon: Building2,
    preset: { endpoint: "Ollama", model: "llama3.3:70b" },
  },
  {
    name: "legal-review",
    label: "Legal Review",
    description: "Contract review checklist on Claude Opus",
    group: "Company Models",
    preset: { endpoint: "anthropic", model: "claude-opus-4-1" },
  },
]

export const endpointOf = (value: string) => ENDPOINTS.find((e) => e.value === value)

export const modelLabel = (endpoint: Endpoint, model: string) =>
  endpoint.isAgents ? (endpoint.agentNames?.[model] ?? model) : model
