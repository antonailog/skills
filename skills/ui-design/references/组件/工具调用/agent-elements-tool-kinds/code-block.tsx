// 移植新增：原作用 streamdown 渲染 ```json 代码块（@streamdown/code，github-light / github-dark，controls 关掉），
// 再由 agent-ui.css 的 .an-markdown [data-streamdown=...] 规则改成：细边框圆角、28px 高的灰色标题栏写语言名、正文 12px。
// 候选页没装 streamdown，这里按那几条 CSS 手写同样外观
import type { CSSProperties } from "react";
import { useHighlightedLines, type HlLang } from "./highlight";

export function CodeBlock({ code, language }: { code: string; language: HlLang }) {
  const lines = useHighlightedLines(code, language);
  return (
    <div
      data-streamdown="code-block"
      className="my-0 flex flex-col overflow-hidden rounded-(--an-tool-border-radius) border border-(--an-border-color) text-[12px]"
    >
      <div
        data-streamdown="code-block-header"
        className="relative flex h-7 items-center border-b border-(--an-tool-border-color) bg-(--an-tool-background) pr-2.5 pl-2 text-[12px] text-muted-foreground lowercase"
      >
        {language}
      </div>
      <div data-streamdown="code-block-body" className="overflow-x-auto py-2">
        <pre className="m-0 bg-transparent px-3 font-mono text-[12px] leading-5">
          <code>
            {code.split("\n").map((raw, i) => (
              <span key={i} className="block">
                {lines?.[i]
                  ? lines[i].map((t, k) => (
                      <span
                        key={k}
                        style={{ "--hl-l": t.light ?? "inherit", "--hl-d": t.dark ?? t.light ?? "inherit" } as CSSProperties}
                        className="text-(--hl-l) dark:text-(--hl-d)"
                      >
                        {t.content}
                      </span>
                    ))
                  : raw || " "}
              </span>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
