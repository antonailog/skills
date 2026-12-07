// 来源：https://uipkge.dev/blocks/environment-variables-manager ｜ 许可证：MIT（uday-a/uipkge-registry）
// 移植改动：外层包入 560px 迷你应用框并支持内部滚动；将 Edit / Import 弹窗改为框内 absolute 弹层；
// 补齐本项目缺失的 success / info / warning / chart-2 语义色映射并适配标准 Textarea onChange。

import { EnvironmentVariablesManager } from "./environment-variables-manager"

export default function UipkgeEnvVarsFormDemo() {
  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div className="flex h-full flex-col">
        <header className="flex h-12 shrink-0 items-center justify-between border-b bg-background/95 px-6">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">acme-web</span>
            <span>/</span>
            <span>Settings</span>
            <span>/</span>
            <span className="text-foreground">Environment Variables</span>
          </div>
          <span className="text-xs text-muted-foreground">
            AES-256-GCM · Scoped Key-Value Form
          </span>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          <EnvironmentVariablesManager />
        </div>
      </div>
    </div>
  )
}
