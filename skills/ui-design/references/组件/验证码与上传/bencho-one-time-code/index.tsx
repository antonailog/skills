// 来源：https://bencho.dev/blocks/one-time-code | 许可证：MIT (cabralorenzo/bencho)
// 移植说明：完整保留原作单隐藏 input + SVG goo 滤镜液态融合 + 弹簧光标与错码逐格波浪微颤逻辑；
// CSS 类名、keyframes 与 token 均加 bencho-one-time-code- 前缀并适配 html.dark，新增演示控制条便于反复体验通过融合与错码微颤。

import { useRef, useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Otp, type OtpHandle, type OtpPhase } from "./otp";
import "./otp.css";

const MODES = [
  { key: "Accept", label: "通过融合 (Accept)" },
  { key: "Reject", label: "错码微颤 (Reject)" },
] as const;

type Mode = (typeof MODES)[number]["key"];

export default function BenchoOneTimeCodeDemo() {
  const [answer, setAnswer] = useState<Mode>("Accept");
  const [length, setLength] = useState<4 | 6>(6);
  const [corner, setCorner] = useState(12);
  const [phase, setPhase] = useState<OtpPhase>("type");
  const otpRef = useRef<OtpHandle>(null);

  const sampleCode = length === 4 ? "4289" : "428916";

  const handleModeChange = (next: Mode) => {
    setAnswer(next);
    otpRef.current?.reset();
  };

  return (
    <div className="bencho-one-time-code-scope flex w-full flex-col items-center gap-5">
      <VariantTabs items={MODES} value={answer} onChange={handleModeChange} />

      <div
        className="flex min-h-[168px] w-full max-w-md flex-col items-center justify-center gap-4 rounded-2xl border px-6 py-8"
        style={{
          background: "var(--bencho-surface)",
          borderColor: "var(--bencho-border)",
        }}
      >
        <Otp
          ref={otpRef}
          length={length}
          answer={answer}
          corner={corner}
          onPhaseChange={setPhase}
        />
        <p className="text-xs" style={{ color: "var(--bencho-ink-3)" }}>
          {phase === "ok"
            ? "点击 Verified 胶囊可重新裂开为输入框"
            : phase === "check"
              ? "校验中…"
              : phase === "no"
                ? "验证码错误，逐格微颤并清空"
                : `点击方格直接输入或粘贴 ${length} 位数字`}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <button
          type="button"
          onClick={() => otpRef.current?.simulateType(sampleCode, answer)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 font-medium text-white transition-colors hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
        >
          <Sparkles className="size-3.5" />
          演示填入 {sampleCode}
        </button>

        <button
          type="button"
          onClick={() => otpRef.current?.reset()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
        >
          <RotateCcw className="size-3.5" />
          重置
        </button>

        <div className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 bg-white p-0.5 dark:border-neutral-700 dark:bg-neutral-900">
          {([4, 6] as const).map((len) => (
            <button
              key={len}
              type="button"
              onClick={() => setLength(len)}
              className={`cursor-pointer rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                length === len
                  ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                  : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
              }`}
            >
              {len} 位
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 py-1 text-neutral-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
          <span>圆角 {corner}px</span>
          <input
            type="range"
            min={0}
            max={22}
            value={corner}
            onChange={(e) => setCorner(Number(e.target.value))}
            className="w-16 accent-neutral-900 dark:accent-white"
          />
        </label>
      </div>
    </div>
  );
}
