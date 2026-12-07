// 来源：https://elements.ai-sdk.dev/components/code-block （vercel/ai-elements，Apache-2.0）
// 移植：语言下拉原作是 TypeScript / Python / Rust / Go 四版 greet，单文件候选页只引入了 tsx / bash / json 语法，
// 改成 TypeScript（原文）/ Bash / JSON 三版；onCopy、onError 的 console 输出去掉。
// 两个切换对应官方两个示例：code-block（语言切换）、code-block-dark（外层套 .dark 强制深色，jsx 用 tsx 语法高亮）
import { useCallback, useState } from "react"
import { FileIcon } from "lucide-react"
import { VariantTabs } from "@/lib/variant-tabs"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockCopyButton,
  CodeBlockFilename,
  CodeBlockHeader,
  CodeBlockLanguageSelector,
  CodeBlockLanguageSelectorContent,
  CodeBlockLanguageSelectorItem,
  CodeBlockLanguageSelectorTrigger,
  CodeBlockLanguageSelectorValue,
  CodeBlockTitle,
  type BundledLanguage,
} from "./code-block"

const VARIANTS = [
  { key: "selector", label: "语言切换" },
  { key: "dark", label: "强制深色" },
] as const
type Variant = (typeof VARIANTS)[number]["key"]

export default function Demo() {
  const [v, setV] = useState<Variant>("selector")

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      <div className="w-full">{v === "selector" ? <Example /> : <DarkExample />}</div>
    </div>
  )
}

const codeExamples = {
  typescript: {
    code: `function greet(name: string): string {
  return \`Hello, \${name}!\`;
}

console.log(greet("World"));`,
    filename: "greet.ts",
    lang: "tsx",
  },
  bash: {
    code: `greet() {
  local name="$1"
  echo "Hello, \${name}!"
}

greet "World"`,
    filename: "greet.sh",
    lang: "bash",
  },
  json: {
    code: `{
  "function": "greet",
  "arguments": { "name": "World" },
  "returns": "Hello, World!"
}`,
    filename: "greet.json",
    lang: "json",
  },
} as const satisfies Record<
  string,
  { code: string; filename: string; lang: BundledLanguage }
>

type Language = keyof typeof codeExamples

const languages: { value: Language; label: string }[] = [
  { label: "TypeScript", value: "typescript" },
  { label: "Bash", value: "bash" },
  { label: "JSON", value: "json" },
]

const Example = () => {
  const [language, setLanguage] = useState<Language>("typescript")
  const { code, filename, lang } = codeExamples[language]

  const handleLanguageChange = useCallback((value: string) => {
    setLanguage(value as Language)
  }, [])

  return (
    <CodeBlock code={code} language={lang}>
      <CodeBlockHeader>
        <CodeBlockTitle>
          <FileIcon size={14} />
          <CodeBlockFilename>{filename}</CodeBlockFilename>
        </CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockLanguageSelector
            onValueChange={handleLanguageChange}
            value={language}
          >
            <CodeBlockLanguageSelectorTrigger>
              <CodeBlockLanguageSelectorValue />
            </CodeBlockLanguageSelectorTrigger>
            <CodeBlockLanguageSelectorContent>
              {languages.map((l) => (
                <CodeBlockLanguageSelectorItem key={l.value} value={l.value}>
                  {l.label}
                </CodeBlockLanguageSelectorItem>
              ))}
            </CodeBlockLanguageSelectorContent>
          </CodeBlockLanguageSelector>
          <CodeBlockCopyButton />
        </CodeBlockActions>
      </CodeBlockHeader>
    </CodeBlock>
  )
}

const darkCode = `function MyComponent(props) {
  return (
    <div>
      <h1>Hello, {props.name}!</h1>
      <p>This is an example React component.</p>
    </div>
  );
}`

const DarkExample = () => (
  <div className="dark">
    <CodeBlock code={darkCode} language="tsx">
      <CodeBlockHeader>
        <CodeBlockTitle>
          <FileIcon size={14} />
          <CodeBlockFilename>MyComponent.jsx</CodeBlockFilename>
        </CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton />
        </CodeBlockActions>
      </CodeBlockHeader>
    </CodeBlock>
  </div>
)
