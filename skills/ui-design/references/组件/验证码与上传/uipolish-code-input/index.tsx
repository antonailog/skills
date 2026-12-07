// 来源：https://uipolish.com/components/code-input | 许可证：MIT (cortez/uipolish)
// 移植说明：完整保留原作零依赖 CSS Modules 折叠变形胶囊（Verifying → Verified）与 TextMorph 字符变形动效；
// 所有 @property、@keyframes 加上 uipolish-code-input- 前缀，tokens.css 作用域隔离至 .uipolish-code-input-scope 并适配 html.dark，icons.tsx 仅保留本组件使用的 alert 图标路径以减小单文件体积。

import { useEffect, useRef, useState } from "react";
import { RotateCcw, ShieldAlert, ShieldCheck } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { CodeInput, type CodeInputStatus } from "./code-input";
import "./tokens.css";

const VARIANTS = [
  { key: "verify", label: "折叠校验态" },
  { key: "alphanumeric", label: "字母数字" },
  { key: "states", label: "报错与禁用" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function UiPolishCodeInputDemo() {
  const [variant, setVariant] = useState<Variant>("verify");
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<CodeInputStatus>("idle");
  const [alphaCode, setAlphaCode] = useState("A7K");
  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const verifyCode = (value: string) => {
    clearTimer();
    setStatus("verifying");
    timerRef.current = window.setTimeout(() => {
      if (value === "000000") {
        setStatus("error");
      } else {
        setStatus("success");
      }
    }, 1300);
  };

  const resetVerify = () => {
    clearTimer();
    setCode("");
    setStatus("idle");
  };

  const triggerSample = (sample: string) => {
    clearTimer();
    setCode(sample);
    verifyCode(sample);
  };

  return (
    <div className="uipolish-code-input-scope flex w-full flex-col items-center gap-5">
      <VariantTabs
        items={VARIANTS}
        value={variant}
        onChange={(next) => {
          setVariant(next);
          if (next === "verify") resetVerify();
        }}
      />

      {variant === "verify" && (
        <div className="flex w-full max-w-md flex-col items-center gap-5">
          <div className="flex w-full justify-center rounded-xl border border-neutral-200/80 bg-white px-6 py-7 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
            <CodeInput
              label="Verification code"
              length={6}
              group={3}
              value={code}
              status={status}
              hint="任意 6 位数字通过；输入 000000 触发失败回弹"
              onValueChange={(val) => {
                setCode(val);
                if (status === "error") setStatus("idle");
              }}
              onComplete={verifyCode}
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => triggerSample("482916")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 font-medium text-white transition-colors hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
            >
              <ShieldCheck className="size-3.5" />
              模拟通过 (482916)
            </button>
            <button
              type="button"
              onClick={() => triggerSample("000000")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 font-medium text-red-700 transition-colors hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300 dark:hover:bg-red-950"
            >
              <ShieldAlert className="size-3.5" />
              模拟错码 (000000)
            </button>
            <button
              type="button"
              onClick={resetVerify}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <RotateCcw className="size-3.5" />
              重置
            </button>
          </div>
        </div>
      )}

      {variant === "alphanumeric" && (
        <div className="flex w-full max-w-md justify-center rounded-xl border border-neutral-200/80 bg-white px-6 py-7 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
          <CodeInput
            label="Recovery code"
            length={6}
            group={3}
            characters="alphanumeric"
            value={alphaCode}
            onValueChange={setAlphaCode}
            hint="自动转大写，支持字母与数字及剪贴板粘贴"
          />
        </div>
      )}

      {variant === "states" && (
        <div className="flex w-full max-w-md flex-col items-center gap-5 rounded-xl border border-neutral-200/80 bg-white px-6 py-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
          <CodeInput
            label="Invalid code"
            length={6}
            group={3}
            defaultValue="123456"
            error="That code has expired. Request a new one."
          />
          <CodeInput
            label="Disabled"
            length={4}
            defaultValue="84"
            disabled
            hint="Too many attempts — wait 30 seconds."
          />
        </div>
      )}
    </div>
  );
}
