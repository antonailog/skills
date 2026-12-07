// 来源：https://beui.dev/components/blocks/not-found （MIT，starc007/ui-components）
// 移植说明：完整移植 7 个源码文件（terminal/shared/text-reveal/ease/use-hover-capable/i18n），外层适配 560px 迷你应用框，顶部提供 EN/ZH 文案切换与打字动画重放按钮，拦截链接跳转并显示框内操作反馈。

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { LocaleProvider } from "./i18n";
import { NotFoundTerminal } from "./terminal";

const LOCALES = [
  { key: "en", label: "英文默认 (EN)" },
  { key: "zh", label: "中文覆写 (ZH)" },
] as const;

type LocaleKey = (typeof LOCALES)[number]["key"];

const ZH_MESSAGES = {
  notFound: {
    title: "页面未找到",
    description: "你要访问的页面可能已移动、被删除，或从未存在。",
    homeLabel: "返回首页",
    browseLabel: "浏览组件目录",
    terminalError: "cd: 没有那个文件或目录: /page",
  },
};

export default function BeuiNotFoundTerminalDemo() {
  const [locale, setLocale] = useState<LocaleKey>("en");
  const [replayKey, setReplayKey] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={LOCALES}
          value={locale}
          onChange={(k) => {
            setLocale(k);
            setNotice(null);
            setReplayKey((n) => n + 1);
          }}
        />
        <button
          type="button"
          onClick={() => {
            setNotice(null);
            setReplayKey((n) => n + 1);
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3.5" />
          重放打字动效
        </button>
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <LocaleProvider
          locale={locale === "zh" ? "zh-CN" : "en"}
          messages={locale === "zh" ? ZH_MESSAGES : undefined}
        >
          <NotFoundTerminal
            key={`${locale}-${replayKey}`}
            className="h-full min-h-0"
            onActionClick={(action) =>
              setNotice(
                action === "home"
                  ? locale === "zh"
                    ? "已触发：返回首页 (/)"
                    : "Triggered: Back home (/)"
                  : locale === "zh"
                    ? "已触发：浏览组件目录 (/components/motion)"
                    : "Triggered: Browse components (/components/motion)",
              )
            }
          />
        </LocaleProvider>
        {notice && (
          <div
            role="status"
            className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-border bg-card/95 px-3.5 py-1.5 font-mono text-xs text-muted-foreground shadow-xs backdrop-blur-xs"
          >
            {notice}
          </div>
        )}
      </div>
    </div>
  );
}
