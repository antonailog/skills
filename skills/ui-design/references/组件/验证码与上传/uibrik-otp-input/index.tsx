// 自建仿制：参考 https://uibrik.com/components/otp-input，不是原作代码
// 说明：按原站双态截图与调研说明自建：6 枚浅灰超椭圆槽位，输满 6 位后并拢融合成整条红/绿结果胶囊，
// 字符在胶囊内做从左到右乱序解码（scramble）过渡到 FAILED 或 VERIFIED；支持键盘输入、粘贴、重放与深色模式。

import { useRef, useState } from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  UibrikOtpInput,
  type OtpPhase,
  type UibrikOtpInputHandle,
} from "./otp-input";

const MODES = [
  { key: "auto", label: "真实校验 (123456 通过)" },
  { key: "fail", label: "强制失败 (FAILED)" },
  { key: "pass", label: "强制通过 (VERIFIED)" },
] as const;

type DemoMode = (typeof MODES)[number]["key"];

export default function UibrikOtpInputDemo() {
  const [mode, setMode] = useState<DemoMode>("auto");
  const [phase, setPhase] = useState<OtpPhase>("idle");
  const otpRef = useRef<UibrikOtpInputHandle>(null);

  const handleModeChange = (next: DemoMode) => {
    setMode(next);
    otpRef.current?.reset("");
  };

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <VariantTabs items={MODES} value={mode} onChange={handleModeChange} />

      <div className="flex min-h-[190px] w-full max-w-[520px] flex-col items-center justify-center rounded-2xl border border-neutral-200/80 bg-white px-6 py-10 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-neutral-950">
        <UibrikOtpInput
          ref={otpRef}
          initialValue="4829"
          onPhaseChange={setPhase}
          onVerify={(code) => {
            if (mode === "fail") return "failed";
            if (mode === "pass") return "verified";
            return code === "123456" ? "verified" : "failed";
          }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <button
          type="button"
          onClick={() => otpRef.current?.simulateInput("482915", "failed")}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#fee4e4] px-3 py-1.5 font-medium text-[#b91c1c] transition-colors hover:bg-[#fecaca] dark:bg-red-950/70 dark:text-red-300 dark:hover:bg-red-950"
        >
          <XCircle className="size-3.5" />
          演示失败融合 (FAILED)
        </button>

        <button
          type="button"
          onClick={() => otpRef.current?.simulateInput("123456", "verified")}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#dff6e7] px-3 py-1.5 font-medium text-[#15803d] transition-colors hover:bg-[#bbf7d0] dark:bg-emerald-950/70 dark:text-emerald-300 dark:hover:bg-emerald-950"
        >
          <CheckCircle2 className="size-3.5" />
          演示通过融合 (VERIFIED)
        </button>

        <button
          type="button"
          onClick={() => otpRef.current?.reset("")}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
        >
          <RotateCcw className="size-3.5" />
          清空
        </button>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        {phase === "verified"
          ? "已融合为 VERIFIED 胶囊，点击胶囊或「清空」可重新裂开输入"
          : phase === "failed"
            ? "校验失败并解码为 FAILED，稍后自动重置为 6 格空槽"
            : phase === "merging"
              ? "6 格并拢融合并执行字符乱序解码…"
              : "默认已预填 4 位，再键入任意 2 位数字即可触发融合解码；支持直接粘贴 6 位码"}
      </p>
    </div>
  );
}
