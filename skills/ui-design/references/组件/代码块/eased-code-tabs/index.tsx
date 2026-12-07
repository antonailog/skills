// 来源：https://eased.dev/components/code-tabs （Eased，easedui/ui，MIT；条目 https://eased.dev/r/code-tabs.json 及其依赖 tabs / eased-indicator / eased-code-core / eased-copy / eased-text-swap / eased-auto-height / progressive-blur / eased-motion / eased-tokens）
// 移植：code-tabs、tabs 和依赖的原语原样搬进本文件夹；eased-tokens 的 Tailwind 主题类换成任意值类 + .eased-code-tabs 作用域里的 --eased-* 变量，@utility（focus-ring、hit-area、fade-x）改成加前缀的普通类；
// shiki 改成 shiki/core + JS 正则引擎 + 静态引入 tsx / bash / json；Demo 照原作 code-tabs-demo.tsx，第三个文件 globals.css 换成 package.json（候选页只带 tsx / bash / json 三种语法），
// 另加一个同 groupId 的「Start the dev server」安装块，演示包管理器选择在块之间同步（原作同步到全页并记进 localStorage）

import { CodeTabs, packageManagerItems, type CodeTabItem } from "./code-tabs";
import { DemoFrame } from "./demo-frame";
import "./eased.css";

const INSTALL = packageManagerItems({ add: "motion @base-ui/react" });
const DEV = packageManagerItems({ run: "dev" });

const FILES: CodeTabItem[] = [
  {
    label: "page.tsx",
    code: `import { Counter } from "./counter";

export default function Page() {
  return <Counter start={3} />;
}`,
  },
  {
    label: "counter.tsx",
    highlight: "6",
    code: `"use client";

import { useState } from "react";
import { NumberRoll } from "@/components/eased/number-roll/number-roll";

export function Counter({ start = 0 }: { start?: number }) {
  const [count, setCount] = useState(start);
  return (
    <button onClick={() => setCount((n) => n + 1)}>
      <NumberRoll value={count} />
    </button>
  );
}`,
  },
  {
    label: "package.json",
    code: `{
  "name": "my-app",
  "private": true,
  "scripts": {
    "dev": "next dev"
  },
  "dependencies": {
    "@base-ui/react": "^1.0.0",
    "motion": "^12.0.0"
  }
}`,
  },
];

/** Install in your package manager (synced page-wide), then three files of different heights and languages. */
export default function Demo() {
  return (
    <div className="eased-code-tabs flex w-full justify-center">
      <DemoFrame>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 [scrollbar-width:thin]">
          <section className="flex flex-col gap-2">
            <h3 className="text-[0.8125rem]/[1.4] tracking-[-0.003em] font-medium text-(--eased-text)">Install</h3>
            <CodeTabs items={INSTALL} groupId="package-manager" label="Package manager" className="rounded-(--eased-radius-control)" />
          </section>
          <section className="flex flex-col gap-2">
            <h3 className="text-[0.8125rem]/[1.4] tracking-[-0.003em] font-medium text-(--eased-text)">Start the dev server</h3>
            <CodeTabs items={DEV} groupId="package-manager" label="Package manager" className="rounded-(--eased-radius-control)" />
          </section>
          <section className="flex flex-col gap-2">
            <h3 className="text-[0.8125rem]/[1.4] tracking-[-0.003em] font-medium text-(--eased-text)">Use it</h3>
            <CodeTabs items={FILES} className="rounded-(--eased-radius-control)" />
          </section>
        </div>
      </DemoFrame>
    </div>
  );
}
