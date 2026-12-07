// Kibo UI code-block（shadcnblocks/kibo，MIT）。改动：
// - shiki 的 codeToHtml（完整包）换成 shiki/core + JS 正则引擎，静态引入 tsx / bash / json；js、jsx、ts 都用 tsx 语法高亮
// - 深色主题原作是 github-dark-default，模块统一只带 github-light / github-dark 一亮一暗，改成 github-dark
// - @radix-ui/react-use-controllable-state 换成组件内的小实现；文件名图标表只留常见几项（react-icons/si）
// - Button / Select 用本工程 @/ui；其余 className、transformers 配置原样
import {
  transformerNotationDiff,
  transformerNotationErrorLevel,
  transformerNotationFocus,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
} from "@shikijs/transformers"
import { CheckIcon, CopyIcon } from "lucide-react"
import type {
  ComponentProps,
  HTMLAttributes,
  ReactElement,
  ReactNode,
} from "react"
import {
  cloneElement,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react"
import type { IconType } from "react-icons"
import {
  SiCss,
  SiDotenv,
  SiGnubash,
  SiHtml5,
  SiJavascript,
  SiJson,
  SiMarkdown,
  SiPython,
  SiReact,
  SiTypescript,
} from "react-icons/si"
import { createHighlighterCore, type HighlighterCore } from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"
import tsx from "@shikijs/langs/tsx"
import bash from "@shikijs/langs/bash"
import json from "@shikijs/langs/json"
import githubLight from "@shikijs/themes/github-light"
import githubDark from "@shikijs/themes/github-dark"
import { Button } from "@/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select"
import { cn } from "@/lib/utils"

export type BundledLanguage = string

const filenameIconMap = {
  ".env": SiDotenv,
  "*.css": SiCss,
  "*.sh": SiGnubash,
  "*.html": SiHtml5,
  "*.js": SiJavascript,
  "*.json": SiJson,
  "*.md": SiMarkdown,
  "*.py": SiPython,
  "*.jsx": SiReact,
  "*.tsx": SiReact,
  "*.ts": SiTypescript,
}

const lineNumberClassNames = cn(
  "[&_code]:[counter-reset:line]",
  "[&_code]:[counter-increment:line_0]",
  "[&_.line]:before:content-[counter(line)]",
  "[&_.line]:before:inline-block",
  "[&_.line]:before:[counter-increment:line]",
  "[&_.line]:before:w-4",
  "[&_.line]:before:mr-4",
  "[&_.line]:before:text-[13px]",
  "[&_.line]:before:text-right",
  "[&_.line]:before:text-muted-foreground/50",
  "[&_.line]:before:font-mono",
  "[&_.line]:before:select-none"
)

const darkModeClassNames = cn(
  "dark:[&_.shiki]:!text-[var(--shiki-dark)]",
  "dark:[&_.shiki]:![font-style:var(--shiki-dark-font-style)]",
  "dark:[&_.shiki]:![font-weight:var(--shiki-dark-font-weight)]",
  "dark:[&_.shiki]:![text-decoration:var(--shiki-dark-text-decoration)]",
  "dark:[&_.shiki_span]:!text-[var(--shiki-dark)]",
  "dark:[&_.shiki_span]:![font-style:var(--shiki-dark-font-style)]",
  "dark:[&_.shiki_span]:![font-weight:var(--shiki-dark-font-weight)]",
  "dark:[&_.shiki_span]:![text-decoration:var(--shiki-dark-text-decoration)]"
)

const lineHighlightClassNames = cn(
  "[&_.line.highlighted]:bg-blue-50",
  "[&_.line.highlighted]:after:bg-blue-500",
  "[&_.line.highlighted]:after:absolute",
  "[&_.line.highlighted]:after:left-0",
  "[&_.line.highlighted]:after:top-0",
  "[&_.line.highlighted]:after:bottom-0",
  "[&_.line.highlighted]:after:w-0.5",
  "dark:[&_.line.highlighted]:!bg-blue-500/10"
)

const lineDiffClassNames = cn(
  "[&_.line.diff]:after:absolute",
  "[&_.line.diff]:after:left-0",
  "[&_.line.diff]:after:top-0",
  "[&_.line.diff]:after:bottom-0",
  "[&_.line.diff]:after:w-0.5",
  "[&_.line.diff.add]:bg-emerald-50",
  "[&_.line.diff.add]:after:bg-emerald-500",
  "[&_.line.diff.remove]:bg-rose-50",
  "[&_.line.diff.remove]:after:bg-rose-500",
  "dark:[&_.line.diff.add]:!bg-emerald-500/10",
  "dark:[&_.line.diff.remove]:!bg-rose-500/10"
)

const lineFocusedClassNames = cn(
  "[&_code:has(.focused)_.line]:blur-[2px]",
  "[&_code:has(.focused)_.line.focused]:blur-none"
)

const wordHighlightClassNames = cn(
  "[&_.highlighted-word]:bg-blue-50",
  "dark:[&_.highlighted-word]:!bg-blue-500/10"
)

const codeBlockClassName = cn(
  "mt-0 bg-background text-sm",
  "[&_pre]:py-4",
  "[&_.shiki]:!bg-transparent",
  "[&_code]:w-full",
  "[&_code]:grid",
  "[&_code]:overflow-x-auto",
  "[&_code]:bg-transparent",
  "[&_.line]:px-4",
  "[&_.line]:w-full",
  "[&_.line]:relative"
)

// 只引入了 tsx / bash / json，其余 JS 系语言都落到 tsx 语法
const languageAliases: Record<string, string> = {
  js: "tsx",
  jsx: "tsx",
  ts: "tsx",
  typescript: "tsx",
  javascript: "tsx",
  tsx: "tsx",
  bash: "shellscript",
  sh: "shellscript",
  shell: "shellscript",
  json: "json",
}

let highlighterPromise: Promise<HighlighterCore> | undefined

const getHighlighter = () => {
  highlighterPromise ??= createHighlighterCore({
    langs: [tsx, bash, json],
    themes: [githubLight, githubDark],
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  })
  return highlighterPromise
}

const transformers = [
  transformerNotationDiff({
    matchAlgorithm: "v3",
  }),
  transformerNotationHighlight({
    matchAlgorithm: "v3",
  }),
  transformerNotationWordHighlight({
    matchAlgorithm: "v3",
  }),
  transformerNotationFocus({
    matchAlgorithm: "v3",
  }),
  transformerNotationErrorLevel({
    matchAlgorithm: "v3",
  }),
]

const highlight = async (
  html: string,
  language?: BundledLanguage,
  themes?: { light: string; dark: string }
) => {
  const highlighter = await getHighlighter()
  return highlighter.codeToHtml(html, {
    lang: languageAliases[language ?? "typescript"] ?? "text",
    themes: themes ?? {
      light: "github-light",
      dark: "github-dark",
    },
    transformers,
  })
}

type CodeBlockData = {
  language: string
  filename: string
  code: string
}

type CodeBlockContextType = {
  value: string | undefined
  onValueChange: ((value: string) => void) | undefined
  data: CodeBlockData[]
}

const CodeBlockContext = createContext<CodeBlockContextType>({
  value: undefined,
  onValueChange: undefined,
  data: [],
})

// @radix-ui/react-use-controllable-state 的最小替代
function useControllableState({
  prop,
  defaultProp,
  onChange,
}: {
  prop?: string
  defaultProp: string
  onChange?: (value: string) => void
}) {
  const [inner, setInner] = useState(defaultProp)
  const value = prop ?? inner
  const setValue = useCallback(
    (next: string) => {
      if (prop === undefined) setInner(next)
      onChange?.(next)
    },
    [prop, onChange]
  )
  return [value, setValue] as const
}

export type CodeBlockProps = HTMLAttributes<HTMLDivElement> & {
  defaultValue?: string
  value?: string
  onValueChange?: (value: string) => void
  data: CodeBlockData[]
}

export const CodeBlock = ({
  value: controlledValue,
  onValueChange: controlledOnValueChange,
  defaultValue,
  className,
  data,
  ...props
}: CodeBlockProps) => {
  const [value, onValueChange] = useControllableState({
    defaultProp: defaultValue ?? "",
    prop: controlledValue,
    onChange: controlledOnValueChange,
  })

  return (
    <CodeBlockContext.Provider value={{ value, onValueChange, data }}>
      <div
        className={cn("size-full overflow-hidden rounded-md border", className)}
        {...props}
      />
    </CodeBlockContext.Provider>
  )
}

export type CodeBlockHeaderProps = HTMLAttributes<HTMLDivElement>

export const CodeBlockHeader = ({
  className,
  ...props
}: CodeBlockHeaderProps) => (
  <div
    className={cn(
      "flex flex-row items-center border-b bg-secondary p-1",
      className
    )}
    {...props}
  />
)

export type CodeBlockFilesProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> & {
  children: (item: CodeBlockData) => ReactNode
}

export const CodeBlockFiles = ({
  className,
  children,
  ...props
}: CodeBlockFilesProps) => {
  const { data } = useContext(CodeBlockContext)

  return (
    <div
      className={cn("flex grow flex-row items-center gap-2", className)}
      {...props}
    >
      {data.map(children)}
    </div>
  )
}

export type CodeBlockFilenameProps = HTMLAttributes<HTMLDivElement> & {
  icon?: IconType
  value?: string
}

export const CodeBlockFilename = ({
  className,
  icon,
  value,
  children,
  ...props
}: CodeBlockFilenameProps) => {
  const { value: activeValue } = useContext(CodeBlockContext)
  const defaultIcon = Object.entries(filenameIconMap).find(([pattern]) => {
    const regex = new RegExp(
      `^${pattern.replace(/\\/g, "\\\\").replace(/\./g, "\\.").replace(/\*/g, ".*")}$`
    )
    return regex.test(children as string)
  })?.[1]
  const Icon = icon ?? defaultIcon

  if (value !== activeValue) {
    return null
  }

  return (
    <div
      className="flex items-center gap-2 bg-secondary px-4 py-1.5 text-muted-foreground text-xs"
      {...props}
    >
      {Icon && <Icon className="h-4 w-4 shrink-0" />}
      <span className="flex-1 truncate">{children}</span>
    </div>
  )
}

export type CodeBlockSelectProps = ComponentProps<typeof Select>

export const CodeBlockSelect = (props: CodeBlockSelectProps) => {
  const { value, onValueChange } = useContext(CodeBlockContext)

  return <Select onValueChange={onValueChange} value={value} {...props} />
}

export type CodeBlockSelectTriggerProps = ComponentProps<typeof SelectTrigger>

export const CodeBlockSelectTrigger = ({
  className,
  ...props
}: CodeBlockSelectTriggerProps) => (
  <SelectTrigger
    className={cn(
      "w-fit border-none text-muted-foreground text-xs shadow-none",
      className
    )}
    {...props}
  />
)

export type CodeBlockSelectValueProps = ComponentProps<typeof SelectValue>

export const CodeBlockSelectValue = (props: CodeBlockSelectValueProps) => (
  <SelectValue {...props} />
)

export type CodeBlockSelectContentProps = Omit<
  ComponentProps<typeof SelectContent>,
  "children"
> & {
  children: (item: CodeBlockData) => ReactNode
}

export const CodeBlockSelectContent = ({
  children,
  ...props
}: CodeBlockSelectContentProps) => {
  const { data } = useContext(CodeBlockContext)

  return <SelectContent {...props}>{data.map(children)}</SelectContent>
}

export type CodeBlockSelectItemProps = ComponentProps<typeof SelectItem>

export const CodeBlockSelectItem = ({
  className,
  ...props
}: CodeBlockSelectItemProps) => (
  <SelectItem className={cn("text-sm", className)} {...props} />
)

export type CodeBlockCopyButtonProps = ComponentProps<typeof Button> & {
  onCopy?: () => void
  onError?: (error: Error) => void
  timeout?: number
}

export const CodeBlockCopyButton = ({
  asChild,
  onCopy,
  onError,
  timeout = 2000,
  children,
  className,
  ...props
}: CodeBlockCopyButtonProps) => {
  const [isCopied, setIsCopied] = useState(false)
  const { data, value } = useContext(CodeBlockContext)
  const code = data.find((item) => item.language === value)?.code

  const copyToClipboard = () => {
    if (
      typeof window === "undefined" ||
      !navigator.clipboard.writeText ||
      !code
    ) {
      return
    }

    navigator.clipboard.writeText(code).then(() => {
      setIsCopied(true)
      onCopy?.()

      setTimeout(() => setIsCopied(false), timeout)
    }, onError)
  }

  if (asChild) {
    return cloneElement(children as ReactElement<{ onClick?: () => void }>, {
      onClick: copyToClipboard,
    })
  }

  const Icon = isCopied ? CheckIcon : CopyIcon

  return (
    <Button
      className={cn("shrink-0", className)}
      onClick={copyToClipboard}
      size="icon"
      variant="ghost"
      {...props}
    >
      {children ?? <Icon className="text-muted-foreground" size={14} />}
    </Button>
  )
}

type CodeBlockFallbackProps = HTMLAttributes<HTMLDivElement>

const CodeBlockFallback = ({ children, ...props }: CodeBlockFallbackProps) => (
  <div {...props}>
    <pre className="w-full">
      <code>
        {children
          ?.toString()
          .split("\n")
          .map((line, i) => (
            <span className="line" key={i}>
              {line}
            </span>
          ))}
      </code>
    </pre>
  </div>
)

export type CodeBlockBodyProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> & {
  children: (item: CodeBlockData) => ReactNode
}

export const CodeBlockBody = ({ children, ...props }: CodeBlockBodyProps) => {
  const { data } = useContext(CodeBlockContext)

  return <div {...props}>{data.map(children)}</div>
}

export type CodeBlockItemProps = HTMLAttributes<HTMLDivElement> & {
  value: string
  lineNumbers?: boolean
}

export const CodeBlockItem = ({
  children,
  lineNumbers = true,
  className,
  value,
  ...props
}: CodeBlockItemProps) => {
  const { value: activeValue } = useContext(CodeBlockContext)

  if (value !== activeValue) {
    return null
  }

  return (
    <div
      className={cn(
        codeBlockClassName,
        lineHighlightClassNames,
        lineDiffClassNames,
        lineFocusedClassNames,
        wordHighlightClassNames,
        darkModeClassNames,
        lineNumbers && lineNumberClassNames,
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export type CodeBlockContentProps = HTMLAttributes<HTMLDivElement> & {
  themes?: { light: string; dark: string }
  language?: BundledLanguage
  syntaxHighlighting?: boolean
  children: string
}

export const CodeBlockContent = ({
  children,
  themes,
  language,
  syntaxHighlighting = true,
  ...props
}: CodeBlockContentProps) => {
  const [html, setHtml] = useState<string | null>(null)

  useEffect(() => {
    if (!syntaxHighlighting) {
      return
    }

    highlight(children as string, language, themes)
      .then(setHtml)
      .catch(console.error)
  }, [children, themes, syntaxHighlighting, language])

  if (!(syntaxHighlighting && html)) {
    return <CodeBlockFallback>{children}</CodeBlockFallback>
  }

  return (
    <div
      // biome-ignore lint/security/noDangerouslySetInnerHtml: "Kinda how Shiki works"
      dangerouslySetInnerHTML={{ __html: html }}
      {...props}
    />
  )
}
