// 来源：https://design.helpmarq.com/components/toggle-theme-ascii（MIT，nikolas-sapa/ns-ui）
// 移植说明：完整保留 getComputedStyle 实时读取 --background/--foreground 并反色绘制 ASCII 芯片的核心机制，将原作自定义 token（text-ns-muted / outline-ns-accent）映射到 shadcn 语义变量（text-muted-foreground / outline-ring），并在 MutationObserver 中同步外部 html.dark 变化。

import { useEffect, useState } from "react";
import { ThemeToggleAscii } from "./toggle-theme-ascii";

export default function NsuiToggleThemeAsciiDemo() {
  const [tokens, setTokens] = useState({ bg: "", fg: "", dark: false });

  useEffect(() => {
    const read = () => {
      const style = getComputedStyle(document.documentElement);
      setTokens({
        bg: style.getPropertyValue("--background").trim(),
        fg: style.getPropertyValue("--foreground").trim(),
        dark: document.documentElement.classList.contains("dark"),
      });
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => mo.disconnect();
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-5 rounded-xl border border-border bg-card px-6 py-8 text-card-foreground shadow-xs transition-colors">
      <ThemeToggleAscii />

      <div className="w-full space-y-1.5 rounded-md border border-border bg-muted/50 px-3.5 py-2.5 font-mono text-[11px] text-muted-foreground">
        <div className="flex items-center justify-between gap-2">
          <span>--background (chip ink)</span>
          <code className="text-foreground">{tokens.bg || "—"}</code>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span>--foreground (chip bg)</span>
          <code className="text-foreground">{tokens.fg || "—"}</code>
        </div>
        <div className="pt-1 text-[10px] opacity-80">
          芯片始终以当前页面 Token 反色绘制，点击前即可预览切换后的真实明暗配色
        </div>
      </div>
    </div>
  );
}
