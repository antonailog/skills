// 来源：https://eased.dev/components/code-block （Eased，easedui/ui，MIT；条目 https://eased.dev/r/code-block.json 及其依赖 eased-code-core / eased-copy / eased-text-swap / eased-auto-height / progressive-blur / eased-scroll-fade / eased-motion / eased-tokens）
// 移植：code-block 和依赖的原语原样搬进本文件夹；eased-tokens 的 Tailwind 主题类（text-ui-sm、bg-surface-sunken、hover-fine: ……）换成任意值类 + .eased-code-block 作用域里的 --eased-* 变量，
// @utility（focus-ring、hit-area）改成加前缀的普通类；shiki 改成 shiki/core + JS 正则引擎 + 静态引入 tsx / bash / json（.ts 文件用 tsx 语法上色）；
// Demo 第一个变体照原作 code-block-demo.tsx，另加一个「无标题栏」变体演示原作的悬浮复制按钮和 focus 行（其余行变淡，悬停恢复）

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { CodeBlock } from "./code-block";
import { DemoFrame } from "./demo-frame";
import "./eased.css";

const HOOK = `import { useEffect, useRef, useState } from "react";

/**
 * The value, but only once it has stopped changing for \`delay\` ms.
 * Use it to search as someone types without a request per keystroke.
 */
export function useDebouncedValue<T>(value: T, delay = 250): T {
  const [settled, setSettled] = useState(value);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const id = window.setTimeout(() => setSettled(value), delay);
    return () => window.clearTimeout(id);
  }, [value, delay]);

  return settled;
}

// Usage
export function SearchUsers() {
  const [query, setQuery] = useState("");
  const debounced = useDebouncedValue(query, 300);
  const { data, isLoading } = useUsers({ search: debounced });

  return (
    <SearchField value={query} onValueChange={setQuery} busy={isLoading}>
      {data?.map((user) => <UserRow key={user.id} user={user} />)}
    </SearchField>
  );
}
`;

const BUTTON = `export function SaveButton({ saving }: { saving: boolean }) {
  return (
    <button type="submit" disabled={saving}>
      {saving ? <Spinner /> : null}
      {saving ? "Saving…" : "Save"}
    </button>
  );
}`;

const VARIANTS = [
  { key: "collapse", label: "折叠长代码" },
  { key: "bare", label: "无标题栏" },
] as const;

export default function Demo() {
  const [v, setV] = useState<string>("collapse");
  return (
    <div className="eased-code-block flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      {v === "collapse" ? (
        // 原作 CodeBlockDemo：38 行的 hook，高亮 7–8、16–17 行，12 行后折叠
        <DemoFrame>
          <div className="min-h-0 flex-1 overflow-y-auto p-4 [scrollbar-width:thin]">
            <h3 className="text-[0.875rem]/[1.45] tracking-[-0.006em] font-medium text-(--eased-text)">Debounce a value</h3>
            <p className="mt-1 text-[0.8125rem]/[1.4] tracking-[-0.003em] text-pretty text-(--eased-text-secondary)">
              The search waits for a pause in typing. Lines 7–8 keep the settled value; the timer is further down.
            </p>
            <CodeBlock
              className="mt-3 rounded-(--eased-radius-control)"
              title="use-debounced-value.ts"
              code={HOOK}
              lineNumbers
              highlight="7-8, 16-17"
              collapseAfter={12}
            />
          </div>
        </DemoFrame>
      ) : (
        <DemoFrame>
          <div className="min-h-0 flex-1 overflow-y-auto p-4 [scrollbar-width:thin]">
            <h3 className="text-[0.875rem]/[1.45] tracking-[-0.006em] font-medium text-(--eased-text)">Show progress while saving</h3>
            <p className="mt-1 text-[0.8125rem]/[1.4] tracking-[-0.003em] text-pretty text-(--eased-text-secondary)">
              No title bar: the copy button floats in the corner on hover. Lines 4–5 are focused; hover the block to read the rest.
            </p>
            <CodeBlock className="mt-3 rounded-(--eased-radius-control)" lang="tsx" code={BUTTON} focus="4-5" />
          </div>
        </DemoFrame>
      )}
    </div>
  );
}
