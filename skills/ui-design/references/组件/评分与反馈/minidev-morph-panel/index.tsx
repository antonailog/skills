// 来源：https://ui.minidev.pro/docs/morph-panel（https://ui.minidev.pro/r/morph-panel.json） · 许可证：MIT（amankaushik481/minidev-ui）
// 移植：将 MiniDev 自定义语义色与阴影/pop-in 动画作用域化至 .minidev-morph-panel-root 与 minidev-morph-panel-* 前缀；仅在用户主动点开时聚焦 textarea，避免页面加载抢焦点。
import { useState } from "react";
import { StickyNote } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import "./minidev-morph-panel.css";
import { MorphPanel } from "./morph-panel";

const VARIANTS = [
  { key: "top-left", label: "左上展开（默认）" },
  { key: "bottom-right", label: "右下锚点" },
  { key: "custom", label: "自定义面板" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function MinidevMorphPanelDemo() {
  const [variant, setVariant] = useState<Variant>("top-left");
  const [note, setNote] = useState("");
  const [savedNotes, setSavedNotes] = useState<string[]>([]);

  return (
    <div className="minidev-morph-panel-root flex w-full max-w-lg flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="relative h-[270px] w-full rounded-xl border border-border bg-card/70 p-5">
        {variant === "top-left" && (
          <div className="flex h-full flex-col justify-between">
            <div>
              <MorphPanel key="tl" anchor="top-left" label="Feedback" />
            </div>
            <p className="text-muted-foreground text-xs">
              点击 Feedback 按钮体验单表面弹簧拉伸、模糊切换与 ⌘↵ 提交（Esc 或点外关闭并归还焦点）
            </p>
          </div>
        )}

        {variant === "bottom-right" && (
          <div className="flex h-full flex-col justify-between">
            <p className="text-muted-foreground text-xs">
              anchor=&quot;bottom-right&quot;：从右下角胶囊向上向左拉伸展开
            </p>
            <div className="flex justify-end">
              <MorphPanel key="br" anchor="bottom-right" label="Feedback" />
            </div>
          </div>
        )}

        {variant === "custom" && (
          <div className="flex h-full flex-col justify-between">
            <div className="flex items-start justify-between gap-4">
              <MorphPanel
                key="custom"
                anchor="top-left"
                label="Quick note"
                icon={<StickyNote />}
                width={310}
              >
                {({ close }) => (
                  <div className="p-4">
                    <p className="text-[0.8125rem] font-medium text-(--minidev-mp-fg)">
                      Add a quick note
                    </p>
                    <input
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Write a short note..."
                      className="mt-2.5 h-8 w-full rounded-md border border-(--minidev-mp-border) bg-(--minidev-mp-sunken)/60 px-2.5 text-xs text-(--minidev-mp-fg) outline-none focus:border-(--minidev-mp-fg-subtle)"
                    />
                    <div className="mt-3 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={close}
                        className="h-7 cursor-pointer rounded-md px-2.5 text-xs font-medium text-(--minidev-mp-fg-muted) hover:bg-(--minidev-mp-fg)/5"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={!note.trim()}
                        onClick={() => {
                          if (!note.trim()) return;
                          setSavedNotes((prev) => [note.trim(), ...prev.slice(0, 2)]);
                          setNote("");
                          close();
                        }}
                        className="h-7 cursor-pointer rounded-md bg-(--minidev-mp-ink) px-3 text-xs font-medium text-(--minidev-mp-on-ink) disabled:opacity-50"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                )}
              </MorphPanel>
            </div>

            {savedNotes.length > 0 ? (
              <div className="space-y-1">
                <p className="text-muted-foreground text-[11px] font-medium">
                  已保存笔记：
                </p>
                {savedNotes.map((item, idx) => (
                  <p
                    key={`${item}-${idx}`}
                    className="truncate rounded-md bg-muted/60 px-2.5 py-1 text-xs text-foreground"
                  >
                    {item}
                  </p>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-xs">
                通过 children render prop 替换内置表单，close() 自动缩回并归还焦点
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
