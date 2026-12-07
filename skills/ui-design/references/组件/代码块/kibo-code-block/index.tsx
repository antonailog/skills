// 来源：https://www.kibo-ui.com/components/code-block （shadcnblocks/kibo，MIT）
// 移植：高亮改 shiki/core + 静态引入（js/jsx/ts/tsx 都用 tsx 语法），深色主题 github-dark-default 换 github-dark；
// 注释标记（[!code highlight] / focus / ++ / -- / word:xxx）仍由 @shikijs/transformers 处理。
// 切换条对应官方 5 个示例：code-block、highlight-line、highlight-word、focus、diff，代码数据原样；onCopy 的 console 输出去掉
import { useState } from "react"
import { VariantTabs } from "@/lib/variant-tabs"
import {
  CodeBlock,
  CodeBlockBody,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFilename,
  CodeBlockFiles,
  CodeBlockHeader,
  CodeBlockItem,
  CodeBlockSelect,
  CodeBlockSelectContent,
  CodeBlockSelectItem,
  CodeBlockSelectTrigger,
  CodeBlockSelectValue,
} from "./code-block"

const VARIANTS = [
  { key: "default", label: "默认" },
  { key: "line", label: "行高亮" },
  { key: "word", label: "词高亮" },
  { key: "focus", label: "聚焦" },
  { key: "diff", label: "Diff" },
] as const
type Variant = (typeof VARIANTS)[number]["key"]

type Data = { language: string; filename: string; code: string }[]

const EXAMPLES: Record<Variant, Data> = {
  default: [
    {
      language: "jsx",
      filename: "MyComponent.jsx",
      code: `function MyComponent(props) {
  return (
    <div>
      <h1>Hello, {props.name}!</h1>
      <p>This is an example React component.</p>
    </div>
  );
}`,
    },
    {
      language: "tsx",
      filename: "MyComponent.tsx",
      code: `function MyComponent(props: { name: string }) {
  return (
    <div>
      <h1>Hello, {props.name}!</h1>
      <p>This is an example React component.</p>
    </div>
  );
}`,
    },
  ],
  line: [
    {
      language: "jsx",
      filename: "MyComponent.jsx",
      code: `function MyComponent(props) { // [!code highlight]
  return (
    <div>
      <h1>Hello, {props.name}!</h1> // [!code highlight]
      <p>This is an example React component.</p>
    </div>
  );
}`,
    },
    {
      language: "tsx",
      filename: "MyComponent.tsx",
      code: `function MyComponent(props: { name: string }) { // [!code highlight]
  return (
    <div>
      <h1>Hello, {props.name}!</h1> // [!code highlight]
      <p>This is an example React component.</p>
    </div>
  );
}`,
    },
  ],
  word: [
    {
      language: "jsx",
      filename: "MyComponent.jsx",
      code: `function MyComponent(props) {
  return (
    <div>
      // [!code word:props.name]
      <h1>Hello, {props.name}!</h1>
      <p>This is an example React component.</p>
    </div>
  );
}`,
    },
    {
      language: "tsx",
      filename: "MyComponent.tsx",
      code: `function MyComponent(props: { name: string }) {
  return (
    <div>
      // [!code word:props.name]
      <h1>Hello, {props.name}!</h1>
      <p>This is an example React component.</p>
    </div>
  );
}`,
    },
  ],
  focus: [
    {
      language: "js",
      filename: "utils.js",
      code: `function calculateDiscount(price, percentage) {
  const discount = price * (percentage / 100); // [!code focus]
  return price - discount;
}

// Example usage
const finalPrice = calculateDiscount(100, 20);
console.log(finalPrice); // 80`,
    },
    {
      language: "ts",
      filename: "utils.ts",
      code: `function calculateDiscount(price: number, percentage: number): number {
  const discount = price * (percentage / 100); // [!code focus]
  return price - discount;
}

// Example usage
const finalPrice: number = calculateDiscount(100, 20);
console.log(finalPrice); // 80`,
    },
  ],
  diff: [
    {
      language: "js",
      filename: "utils.js",
      code: `function calculateTotal(items) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    total += items[i].price * items[i].quantity; // [!code --]
    const itemTotal = items[i].price * items[i].quantity; // [!code ++]
    total += itemTotal; // [!code ++]
  }
  return total;
}`,
    },
    {
      language: "ts",
      filename: "utils.ts",
      code: `interface Item {
  price: number;
  quantity: number;
}

function calculateTotal(items: Item[]): number {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    total += items[i].price * items[i].quantity; // [!code --]
    const itemTotal = items[i].price * items[i].quantity; // [!code ++]
    total += itemTotal; // [!code ++]
  }
  return total;
}`,
    },
  ],
}

const Example = ({ code }: { code: Data }) => (
  <CodeBlock data={code} defaultValue={code[0].language}>
    <CodeBlockHeader>
      <CodeBlockFiles>
        {(item) => (
          <CodeBlockFilename key={item.language} value={item.language}>
            {item.filename}
          </CodeBlockFilename>
        )}
      </CodeBlockFiles>
      <CodeBlockSelect>
        <CodeBlockSelectTrigger>
          <CodeBlockSelectValue />
        </CodeBlockSelectTrigger>
        <CodeBlockSelectContent>
          {(item) => (
            <CodeBlockSelectItem key={item.language} value={item.language}>
              {item.language}
            </CodeBlockSelectItem>
          )}
        </CodeBlockSelectContent>
      </CodeBlockSelect>
      <CodeBlockCopyButton />
    </CodeBlockHeader>
    <CodeBlockBody>
      {(item) => (
        <CodeBlockItem key={item.language} value={item.language}>
          <CodeBlockContent language={item.language}>{item.code}</CodeBlockContent>
        </CodeBlockItem>
      )}
    </CodeBlockBody>
  </CodeBlock>
)

export default function Demo() {
  const [v, setV] = useState<Variant>("default")

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      <div className="w-full">
        <Example key={v} code={EXAMPLES[v]} />
      </div>
    </div>
  )
}
