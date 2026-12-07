// 来源：https://archify.si/gallery/artifacts/production-deployment.architecture.html?theme=dark&present=1#lens=backend~database （Archify，tt-a1i/archify，Apache-2.0 / MIT 双许可）
// 移植：使用官方 render-architecture.mjs 渲染两份官方示例（production-deployment / web-app），剥离内嵌 JetBrains Mono WOFF2 字体以控制单文件体积，共用一套完整官方 HTML/SVG/JS 运行时（保留上下游 Reach 追踪、Lens 滤镜、Route Probe、节点搜索、Live/Still 脉冲、Preset 风格、深浅色与 SVG/PNG/WebM 导出），通过 iframe srcDoc 隔离并同步宿主深浅色。
import * as React from "react";
import { Maximize2, Minimize2, RotateCcw } from "lucide-react";

import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { VariantTabs } from "@/lib/variant-tabs";
import { ARCHIFY_SHELL } from "./archify-shell";
import {
  ARCHIFY_DIAGRAMS,
  type ArchifyDiagramKey,
} from "./archify-diagrams";

const DIAGRAM_TABS = [
  { key: "production-deployment", label: "Production Deployment" },
  { key: "web-app", label: "Sample Web App" },
] as const;

function buildArchifyHtml(
  key: ArchifyDiagramKey,
  theme: "dark" | "light",
  present: boolean,
): string {
  const payload = ARCHIFY_DIAGRAMS[key];
  return ARCHIFY_SHELL.replaceAll("__ARCHIFY_THEME__", theme)
    .replace("__ARCHIFY_PRESET__", payload.preset)
    .replace("__ARCHIFY_PRESENT__", present ? 'data-present="true"' : "")
    .replace("__ARCHIFY_TITLE__", payload.title)
    .replace("__ARCHIFY_HEADING__", payload.heading)
    .replace("__ARCHIFY_SVG__", payload.svg)
    .replace("__ARCHIFY_CARDS__", payload.cards);
}

function readHostTheme(): "dark" | "light" {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export default function ArchifyArchitectureViewerDemo() {
  const [diagramKey, setDiagramKey] = React.useState<ArchifyDiagramKey>(
    "production-deployment",
  );
  const [presentMode, setPresentMode] = React.useState(true);
  const [reloadNonce, setReloadNonce] = React.useState(0);
  const [initialTheme] = React.useState<"dark" | "light">(() => readHostTheme());
  const iframeRef = React.useRef<HTMLIFrameElement>(null);

  const srcDoc = React.useMemo(
    () => buildArchifyHtml(diagramKey, initialTheme, presentMode),
    [diagramKey, initialTheme, presentMode],
  );

  // Sync host html.dark toggles into the running Archify iframe without reloading it
  React.useEffect(() => {
    const sync = () => {
      const theme = readHostTheme();
      iframeRef.current?.contentWindow?.postMessage(
        { type: "archify-sync-theme", theme },
        "*",
      );
    };

    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      {/* Compact Demo Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-card/85 px-3 py-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <VariantTabs
            items={DIAGRAM_TABS}
            value={diagramKey}
            onChange={setDiagramKey}
            className="scale-90 origin-left"
          />
          <Badge variant="secondary" className="hidden text-[11px] font-normal md:inline-flex">
            Click nodes for Reach · Lens / Finder / Live / Export inside toolbar
          </Badge>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            className="h-7 gap-1 text-xs"
            onClick={() => setPresentMode((v) => !v)}
          >
            {presentMode ? (
              <>
                <Minimize2 className="size-3.5" />
                Full Doc
              </>
            ) : (
              <>
                <Maximize2 className="size-3.5" />
                Stage Mode
              </>
            )}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 gap-1 text-xs"
            onClick={() => setReloadNonce((n) => n + 1)}
          >
            <RotateCcw className="size-3.5" />
            Reset
          </Button>
        </div>
      </div>

      {/* Authentic Archify Standalone Viewer */}
      <div className="relative flex-1 w-full overflow-hidden">
        <iframe
          key={`${diagramKey}-${presentMode ? "p" : "f"}-${reloadNonce}`}
          ref={iframeRef}
          title={`Archify ${diagramKey} architecture viewer`}
          srcDoc={srcDoc}
          className="h-full w-full border-0 bg-background"
          sandbox="allow-scripts allow-same-origin allow-downloads"
        />
      </div>
    </div>
  );
}
