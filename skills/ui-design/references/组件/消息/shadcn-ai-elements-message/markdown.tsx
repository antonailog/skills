// 来源：https://github.com/shadcn-ui/ui/blob/main/apps/v4/components/markdown.tsx（shadcn/ui，MIT）
// 移植：Streamdown 没装，换成 react-markdown + remark-gfm；各元素套 Streamdown 默认组件的那套 Tailwind 类（列表、标题、表格、引用），
// 根节点照 Streamdown 的 space-y-4。fenced code 照原作接 CodeBlock（标题写语言、复制按钮、行号）；
// Streamdown 的 useIsCodeFenceIncomplete 换成「流式中且 ``` 个数为奇数」，未闭合时复制按钮禁用
import * as React from "react"
import ReactMarkdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"
import { cn } from "@/lib/utils"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "./code-block"
import { useHighlightedLines } from "./highlight"

const IncompleteContext = React.createContext(false)

function MarkdownCodeBlock({
  code,
  language,
}: {
  code: string
  language: string
}) {
  // True while the closing fence has not arrived yet.
  const incomplete = React.useContext(IncompleteContext)
  const value = code.endsWith("\n") ? code.slice(0, -1) : code
  const lines = useHighlightedLines(value, language)

  return (
    <CodeBlock>
      <CodeBlockHeader>
        <CodeBlockTitle>{language || "text"}</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={value} disabled={incomplete} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers>
        {lines
          ? lines.map((line, index) => (
              <CodeBlockLine key={index}>
                {line.map((t, i) => (
                  <span
                    key={i}
                    className="text-(--sem-hl-l) dark:text-(--sem-hl-d)"
                    style={
                      {
                        "--sem-hl-l": t.light ?? "inherit",
                        "--sem-hl-d": t.dark ?? "inherit",
                      } as React.CSSProperties
                    }
                  >
                    {t.content}
                  </span>
                ))}
              </CodeBlockLine>
            ))
          : value
              .split("\n")
              .map((line, index) => (
                <CodeBlockLine key={index}>{line}</CodeBlockLine>
              ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}

function textOf(node: React.ReactNode): string {
  if (typeof node === "string") return node
  if (Array.isArray(node)) return node.map(textOf).join("")
  if (React.isValidElement<{ children?: React.ReactNode }>(node))
    return textOf(node.props.children)
  return ""
}

// Streamdown 2 默认组件的类
const COMPONENTS: Components = {
  pre: ({ children }) => {
    const child = React.Children.toArray(children)[0]
    const props = React.isValidElement<{ className?: string; children?: React.ReactNode }>(child)
      ? child.props
      : { className: "", children }
    return (
      <MarkdownCodeBlock
        code={textOf(props.children)}
        language={/language-(\S+)/.exec(props.className ?? "")?.[1] ?? ""}
      />
    )
  },
  code: ({ node: _node, className, children, ...props }) => (
    <code
      className={cn(
        "rounded-sm bg-muted px-1 py-0.5 font-mono text-[0.9em]",
        className
      )}
      {...props}
    >
      {children}
    </code>
  ),
  ol: ({ node: _node, className, ...props }) => (
    <ol className={cn("list-inside list-decimal whitespace-normal [li_&]:pl-6", className)} {...props} />
  ),
  ul: ({ node: _node, className, ...props }) => (
    <ul className={cn("list-inside list-disc whitespace-normal [li_&]:pl-6", className)} {...props} />
  ),
  li: ({ node: _node, className, ...props }) => (
    <li className={cn("py-1 [&>p]:inline", className)} {...props} />
  ),
  strong: ({ node: _node, className, ...props }) => (
    <span className={cn("font-semibold", className)} {...props} />
  ),
  a: ({ node: _node, className, ...props }) => (
    <a className={cn("wrap-anywhere font-medium text-primary underline", className)} {...props} />
  ),
  h1: ({ node: _node, className, ...props }) => (
    <h1 className={cn("mt-6 mb-2 text-3xl font-semibold", className)} {...props} />
  ),
  h2: ({ node: _node, className, ...props }) => (
    <h2 className={cn("mt-6 mb-2 text-2xl font-semibold", className)} {...props} />
  ),
  h3: ({ node: _node, className, ...props }) => (
    <h3 className={cn("mt-6 mb-2 text-xl font-semibold", className)} {...props} />
  ),
  blockquote: ({ node: _node, className, ...props }) => (
    <blockquote
      className={cn("my-4 border-l-4 border-muted-foreground/30 pl-4 text-muted-foreground italic", className)}
      {...props}
    />
  ),
  hr: ({ node: _node, className, ...props }) => (
    <hr className={cn("my-6 border-border", className)} {...props} />
  ),
}

function Markdown({
  className,
  children,
  streaming = false,
}: {
  className?: string
  children: string
  streaming?: boolean
}) {
  const incomplete =
    streaming && ((children.match(/^```/gm)?.length ?? 0) % 2 === 1)

  return (
    <IncompleteContext.Provider value={incomplete}>
      <div
        data-slot="markdown"
        className={cn(
          "w-full min-w-0 space-y-4 overflow-hidden whitespace-normal *:first:mt-0 *:last:mb-0",
          className
        )}
      >
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={COMPONENTS}>
          {children}
        </ReactMarkdown>
      </div>
    </IncompleteContext.Provider>
  )
}

export { Markdown }
