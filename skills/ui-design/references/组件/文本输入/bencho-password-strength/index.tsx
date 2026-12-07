// 自建仿制：参考 https://bencho.dev/blocks/password-strength，不是原作代码
// 说明：原站该组件属于 Bencho Pro 闭源授权，未登录仅展示静态预览图；本 Demo 按实拍截图还原双卡片结构、4 段强度条与 4 条规则清单外观，并自建实时强度评估、逐条勾选动效与密码显隐过渡。
import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { PasswordStrength } from "./PasswordStrength";

const PRESETS = [
  { key: "empty", label: "空值", value: "" },
  { key: "weak", label: "弱", value: "pass" },
  { key: "fair", label: "中", value: "Password" },
  { key: "good", label: "良", value: "Password9" },
  { key: "strong", label: "强", value: "Password9!" },
] as const;

const REPLAY_TARGET = "Studio2026!";

export default function Demo() {
  const [password, setPassword] = useState("");
  const [replaying, setReplaying] = useState(false);
  const timerRef = useRef<number | null>(null);

  const stopReplay = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setReplaying(false);
  };

  useEffect(() => stopReplay, []);

  const handleManualChange = (next: string) => {
    if (replaying) stopReplay();
    setPassword(next);
  };

  const handlePreset = (val: string) => {
    stopReplay();
    setPassword(val);
  };

  const handleReplay = () => {
    stopReplay();
    setPassword("");
    setReplaying(true);
    let idx = 0;
    timerRef.current = window.setInterval(() => {
      idx += 1;
      setPassword(REPLAY_TARGET.slice(0, idx));
      if (idx >= REPLAY_TARGET.length) {
        stopReplay();
      }
    }, 150);
  };

  return (
    <div className="mx-auto flex w-full max-w-[400px] flex-col items-center gap-5">
      <PasswordStrength value={password} onChange={handleManualChange} />

      <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs">
        <button
          type="button"
          onClick={handleReplay}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-black/10 bg-white px-2.5 py-1 font-medium text-neutral-700 shadow-2xs transition-colors hover:border-black/25 hover:text-neutral-950 dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-white/30"
        >
          <Play className="size-3 fill-current" />
          {replaying ? "演示中…" : "演示输入"}
        </button>

        {PRESETS.map((p) => {
          const active = !replaying && password === p.value;
          return (
            <button
              key={p.key}
              type="button"
              onClick={() => handlePreset(p.value)}
              className={cn(
                "cursor-pointer rounded-full border px-2.5 py-1 transition-colors",
                active
                  ? "border-neutral-900 bg-neutral-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                  : "border-black/10 bg-white/80 text-neutral-600 hover:border-black/25 hover:text-neutral-900 dark:border-white/12 dark:bg-zinc-900/80 dark:text-zinc-400 dark:hover:text-zinc-100",
              )}
            >
              {p.label}
            </button>
          );
        })}

        {password && !replaying && (
          <button
            type="button"
            onClick={() => handlePreset("")}
            aria-label="清空"
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-black/10 bg-white/80 px-2.5 py-1 text-neutral-500 transition-colors hover:border-black/25 hover:text-neutral-900 dark:border-white/12 dark:bg-zinc-900/80 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <RotateCcw className="size-3" />
            重置
          </button>
        )}
      </div>
    </div>
  );
}
