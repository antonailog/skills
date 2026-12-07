// 来源：https://archify.si/gallery/artifacts/cache-miss.sequence.html?theme=dark&present=1#route=web~db | 许可证：Apache-2.0 / MIT（tt-a1i/archify）
// 移植说明：因原作 template.html 达 882KB（含全 10 类图表与 WebM 录屏引擎）不宜整包塞入单文件 HTML，此处将 sequence 渲染算法、语义图标、4 套视觉预设、#route= 路由聚焦、Passport 检查器、Live/Still 脉冲与 SVG 导出完整移植为轻量 React+SVG 运行时。
import { useState } from "react";
import { ArrowRightLeft } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ASYNC_JOB_SEQUENCE, CACHE_MISS_SEQUENCE } from "./sequence-data";
import { ArchifySequenceViewer } from "./sequence-viewer";
import "./archify-sequence.css";

const EXAMPLES = [
  { key: "cache-miss", label: "Cache Miss Request（#route=web~db）" },
  { key: "async-job", label: "Async Job Roundtrip（Signal Flow）" },
] as const;

type ExampleKey = (typeof EXAMPLES)[number]["key"];

export default function ArchifySequenceViewerDemo() {
  const [example, setExample] = useState<ExampleKey>("cache-miss");
  const spec = example === "cache-miss" ? CACHE_MISS_SEQUENCE : ASYNC_JOB_SEQUENCE;

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b bg-card/80 px-4 py-2">
        <div className="flex items-center gap-2.5">
          <span className="grid size-7 place-items-center rounded-lg bg-muted text-foreground">
            <ArrowRightLeft className="size-4" />
          </span>
          <div>
            <div className="text-[13px] font-semibold leading-tight">
              Archify · Interactive Sequence Viewer
            </div>
            <div className="text-[11px] text-muted-foreground">
              点击参与者查看 Passport · 点击消息看载荷 · 切换 #route= 高亮往返调用链与 4 套视觉预设
            </div>
          </div>
        </div>
        <VariantTabs items={EXAMPLES} value={example} onChange={setExample} />
      </header>

      <ArchifySequenceViewer spec={spec} />
    </div>
  );
}
