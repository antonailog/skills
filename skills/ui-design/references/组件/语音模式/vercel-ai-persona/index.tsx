// 来源：https://elements.ai-sdk.dev/components/persona （Apache-2.0，vercel/ai-elements）
// 移植说明：完整保留 Rive WebGL2 状态机与 6 套官方人格（obsidian / mana / halo / glint / opal / command）及 5 种状态与深浅主题色联动；
// 将 @rive-app/webgl2 的 rive.wasm 指向本地打包资产（RuntimeLoader.setWasmUrl），保留原站 Vercel Blob 的 .riv 状态机资源并在离线加载失败时给出状态提示。

import { useCallback, useEffect, useState } from "react";
import { Play, Pause } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { Persona, type PersonaState, type PersonaVariant } from "./persona";

const VARIANT_TABS: readonly { key: PersonaVariant; label: string }[] = [
  { key: "obsidian", label: "Obsidian" },
  { key: "mana", label: "Mana" },
  { key: "halo", label: "Halo" },
  { key: "glint", label: "Glint" },
  { key: "opal", label: "Opal" },
  { key: "command", label: "Command" },
];

const STATES: readonly { key: PersonaState; label: string }[] = [
  { key: "idle", label: "待机" },
  { key: "listening", label: "聆听" },
  { key: "thinking", label: "思考" },
  { key: "speaking", label: "说话" },
  { key: "asleep", label: "休眠" },
];

export default function VercelAiPersonaDemo() {
  const [variant, setVariant] = useState<PersonaVariant>("obsidian");
  const [state, setState] = useState<PersonaState>("listening");
  const [autoCycle, setAutoCycle] = useState(false);
  const [loadStatus, setLoadStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    setLoadStatus("loading");
  }, [variant]);

  useEffect(() => {
    if (!autoCycle) return;
    const timer = window.setInterval(() => {
      setState((cur) => {
        const idx = STATES.findIndex((s) => s.key === cur);
        return STATES[(idx + 1) % STATES.length].key;
      });
    }, 2200);
    return () => window.clearInterval(timer);
  }, [autoCycle]);

  const handleLoad = useCallback(() => {
    setLoadStatus("ready");
  }, []);

  const handleLoadError = useCallback(() => {
    setLoadStatus("error");
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-5">
      <VariantTabs
        ariaLabel="人格变体"
        items={VARIANT_TABS}
        value={variant}
        onChange={setVariant}
      />

      <div className="relative flex size-48 items-center justify-center rounded-2xl border border-border/70 bg-muted/30">
        <Persona
          key={variant}
          variant={variant}
          state={state}
          onLoad={handleLoad}
          onLoadError={handleLoadError}
          className="size-40"
        />
        {loadStatus === "loading" && (
          <span className="pointer-events-none absolute bottom-2 rounded-full bg-background/85 px-2.5 py-0.5 text-[11px] text-muted-foreground shadow-2xs">
            加载 Rive 动画中…
          </span>
        )}
        {loadStatus === "error" && (
          <div className="pointer-events-none absolute inset-3 flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border bg-background/90 px-3 text-center text-xs text-muted-foreground">
            <span className="font-medium text-foreground">
              远端 .riv 资源暂不可达
            </span>
            <span className="text-[11px]">
              联网打开即可渲染官方 Rive 状态机（{variant} · {state}）
            </span>
          </div>
        )}
      </div>

      {/* 五态切换 + 自动轮播 */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {STATES.map((s) => {
          const active = state === s.key;
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => {
                setAutoCycle(false);
                setState(s.key);
              }}
              className={cn(
                "cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground",
              )}
            >
              {s.label}
              <span className="ml-1 font-mono text-[10px] opacity-65">
                {s.key}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setAutoCycle((v) => !v)}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
            autoCycle
              ? "border-blue-600 bg-blue-600 text-white"
              : "border-border bg-muted/60 text-foreground hover:bg-muted",
          )}
        >
          {autoCycle ? <Pause className="size-3" /> : <Play className="size-3" />}
          {autoCycle ? "停止轮播" : "自动轮播"}
        </button>
      </div>
    </div>
  );
}
