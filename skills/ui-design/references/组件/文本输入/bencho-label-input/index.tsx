// 来源：https://bencho.dev/blocks/label-input（cabralorenzo/bencho），许可证 MIT
// 移植：保留原作 LabelInput.tsx 与 LabelInput.css 的 SVG 顶边切口回缩与逐字轻跳动效，CSS 类名与 keyframes 加 bli-/bencho-label-input- 前缀，内置亮/暗色 token 映射，提供原作的 Email/Password 与圆角（0–26px）切换。
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { LabelInput } from "./LabelInput";

const FIELDS = [
  { key: "Email", label: "Email" },
  { key: "Password", label: "Password（显隐切换）" },
] as const;

type FieldMode = (typeof FIELDS)[number]["key"];

const CORNERS = [0, 12, 20, 26] as const;

export default function Demo() {
  const [field, setField] = useState<FieldMode>("Email");
  const [corner, setCorner] = useState<number>(20);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4">
      <VariantTabs items={FIELDS} value={field} onChange={setField} />

      <div className="flex w-full flex-col items-center gap-6 rounded-2xl border bg-background px-6 py-10 shadow-xs">
        <LabelInput field={field} corner={corner} />

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>圆角</span>
          <div className="inline-flex items-center gap-1 rounded-lg border bg-muted/40 p-0.5">
            {CORNERS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCorner(c)}
                className={cn(
                  "cursor-pointer rounded-md px-2 py-0.5 font-mono text-[11px] transition-colors",
                  corner === c
                    ? "bg-background font-medium text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {c}px
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
