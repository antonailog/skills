// 来源：https://beui.dev/components/agents/code-block （starc007/ui-components，MIT）
// 移植：高亮改 shiki/core + 静态引入 tsx / bash / json，主题从 github 高对比度版换成 github-light / github-dark（见 agent-code.tsx）。
// 原作只有组件、没有自带流式数据，演示用本地计时器每 28ms 追加几个字符模拟 agent 写文件：头部 Writing（转圈）→ Ready（对勾），
// 内容超过 maxHeight 280 后平滑滚动跟到底部；第 8–11 行用 highlightLines 标出；「重放」从头再写一遍
import { useEffect, useState } from "react"
import { RotateCcw } from "lucide-react"
import { CodeBlock } from "./code-block"

const FILE = `import { streamText, tool } from "ai";
import { z } from "zod";

export async function POST(request: Request) {
  const { messages } = await request.json();

  const result = streamText({
    model: "anthropic/claude-sonnet-4.5",
    system: "You are a coding agent. Edit files carefully.",
    messages,
    tools: {
      readFile: tool({
        description: "Read a file from the workspace",
        inputSchema: z.object({ path: z.string() }),
        execute: async ({ path }) => readWorkspaceFile(path),
      }),
      writeFile: tool({
        description: "Write a file to the workspace",
        inputSchema: z.object({ path: z.string(), content: z.string() }),
        execute: async ({ path, content }) => writeWorkspaceFile(path, content),
      }),
    },
  });

  return result.toUIMessageStreamResponse();
}`

const HIGHLIGHT = [8, 9, 10, 11]

export default function Demo() {
  const [length, setLength] = useState(0)
  const streaming = length < FILE.length

  useEffect(() => {
    if (!streaming) return
    const timer = window.setTimeout(
      () => setLength((n) => Math.min(FILE.length, n + 4)),
      28,
    )
    return () => window.clearTimeout(timer)
  }, [length, streaming])

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <CodeBlock
        code={FILE.slice(0, length)}
        language="typescript"
        filename="app/api/agent/route.ts"
        status={streaming ? "streaming" : "complete"}
        highlightLines={HIGHLIGHT}
      />
      <button
        type="button"
        onClick={() => setLength(0)}
        disabled={streaming}
        className="inline-flex h-8 items-center gap-1.5 self-start rounded-full border bg-background px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
      >
        <RotateCcw className="size-3.5" />
        重放
      </button>
    </div>
  )
}
