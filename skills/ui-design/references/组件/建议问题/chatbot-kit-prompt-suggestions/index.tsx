// 来源：https://shadcn-chatbot-kit.vercel.app/r/prompt-suggestions.json（演示页 https://shadcn-chatbot-kit.vercel.app/docs/components/prompt-suggestions） | 许可证：MIT
// 移植调整：保留原作 28 行零依赖组件；用本地 messages state 模拟 append 发送与助手回复，并提供“重置回空态”按钮反复试玩。

import { useState } from "react"
import { RotateCcw } from "lucide-react"
import { Button } from "@/ui/button"
import { PromptSuggestions } from "./prompt-suggestions"

interface Message {
  role: "user" | "assistant"
  content: string
}

const DEFAULT_SUGGESTIONS = [
  "Generate a tasty vegan lasagna recipe for 3 people.",
  "Generate a list of 5 questions for a job interview for a software engineer.",
  "Who won the 2022 FIFA World Cup?",
]

const MOCK_REPLIES: Record<string, string> = {
  [DEFAULT_SUGGESTIONS[0]]:
    "Here is a 3-serving vegan lasagna with roasted zucchini, cashew-tofu ricotta, lentil marinara, and fresh basil—baked at 190°C for 35 minutes.",
  [DEFAULT_SUGGESTIONS[1]]:
    "1. Describe a production bug you traced to a subtle concurrency issue.\n2. How do you decide when to abstract shared code?\n3. Walk through designing a rate limiter…",
  [DEFAULT_SUGGESTIONS[2]]:
    "Argentina won the 2022 FIFA World Cup, defeating France 4–2 on penalties after a 3–3 draw in Lusail.",
}

export default function ChatbotKitPromptSuggestionsDemo() {
  const [messages, setMessages] = useState<Message[]>([])

  const append = (message: { role: "user"; content: string }) => {
    const reply =
      MOCK_REPLIES[message.content] ??
      `Got it — starting a new response for: "${message.content}"`
    setMessages([message, { role: "assistant", content: reply }])
  }

  return (
    <div className="flex w-full max-w-[580px] flex-col gap-4 rounded-xl border bg-background p-6 shadow-xs">
      {messages.length === 0 ? (
        <PromptSuggestions
          label="Try these prompts ✨"
          append={append}
          suggestions={DEFAULT_SUGGESTIONS}
        />
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between border-b pb-2.5">
            <span className="text-xs font-medium text-muted-foreground">已通过 append 发送</span>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => setMessages([])}
            >
              <RotateCcw className="size-3" />
              返回建议网格
            </Button>
          </div>
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={
                m.role === "user"
                  ? "ml-auto max-w-[85%] rounded-2xl bg-primary px-3.5 py-2.5 text-sm text-primary-foreground"
                  : "mr-auto max-w-[90%] whitespace-pre-line rounded-2xl bg-muted px-3.5 py-2.5 text-sm text-foreground"
              }
            >
              {m.content}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
