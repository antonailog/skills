// https://input-otp.rodz.dev/ | MIT (guilhermerodz/input-otp)
// 移植改动：直接使用已安装的 input-otp 包，按官方演示页样式还原 3-3 基准槽位，并补充字母数字、粘贴清洗、禁用态及状态读数以便交互试用；关闭自动聚焦。
import { useState } from "react";
import {
  OTPInput,
  REGEXP_ONLY_DIGITS,
  REGEXP_ONLY_DIGITS_AND_CHARS,
  type SlotProps,
} from "input-otp";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import "./input-otp.css";

const VARIANTS = [
  { key: "default", label: "默认数字 (3-3)" },
  { key: "alphanumeric", label: "字母+数字" },
  { key: "disabled", label: "禁用态" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

function FakeCaret() {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div className="input-otp-caret-blink h-8 w-px bg-foreground" />
    </div>
  );
}

function FakeDash() {
  return (
    <div className="flex w-8 items-center justify-center">
      <div className="h-1 w-3 rounded-full bg-border" />
    </div>
  );
}

function Slot(props: SlotProps) {
  return (
    <div
      className={cn(
        "relative flex h-14 w-10 items-center justify-center text-[1.75rem] font-medium tabular-nums transition-all duration-300",
        "border-y border-r border-border bg-background first:rounded-l-md first:border-l last:rounded-r-md",
        "group-hover:border-accent-foreground/20 group-focus-within:border-accent-foreground/20",
        "outline outline-0 outline-accent-foreground/20",
        props.isActive && "z-10 outline-4 outline-accent-foreground",
      )}
    >
      <div className="group-has-[input[data-input-otp-placeholder-shown]]:opacity-20">
        {props.char ?? props.placeholderChar}
      </div>
      {props.hasFakeCaret && <FakeCaret />}
    </div>
  );
}

export default function InputOtpDemo() {
  const [variant, setVariant] = useState<Variant>("default");
  const [value, setValue] = useState("");
  const [completed, setCompleted] = useState<string | null>(null);
  const [alphaValue, setAlphaValue] = useState("");
  const [alphaCompleted, setAlphaCompleted] = useState<string | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-5">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "default" && (
        <div className="flex w-full flex-col items-center gap-4">
          <OTPInput
            maxLength={6}
            value={value}
            onChange={(next) => {
              setValue(next);
              if (next.length < 6) setCompleted(null);
            }}
            onComplete={(code) => setCompleted(code)}
            pattern={REGEXP_ONLY_DIGITS}
            placeholder="000000"
            pushPasswordManagerStrategy="increase-width"
            containerClassName="group flex items-center has-[:disabled]:opacity-30"
            render={({ slots, isFocused }) => (
              <div className="flex flex-col items-center gap-3">
                <div className="flex items-center">
                  <div className="flex">
                    {slots.slice(0, 3).map((slot, idx) => (
                      <Slot key={idx} {...slot} />
                    ))}
                  </div>
                  <FakeDash />
                  <div className="flex">
                    {slots.slice(3).map((slot, idx) => (
                      <Slot key={idx + 3} {...slot} />
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
                  <span>
                    值：
                    <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
                      {value || "空"}
                    </code>
                  </span>
                  <span>·</span>
                  <span>{isFocused ? "已聚焦（可 Cmd/Ctrl+A 全选）" : "未聚焦"}</span>
                  {completed && (
                    <>
                      <span>·</span>
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">
                        onComplete({completed})
                      </span>
                    </>
                  )}
                </div>
              </div>
            )}
          />

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setValue("482913");
                setCompleted("482913");
              }}
            >
              模拟填充 482913
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setValue("");
                setCompleted(null);
              }}
            >
              清空
            </Button>
          </div>
        </div>
      )}

      {variant === "alphanumeric" && (
        <div className="flex w-full flex-col items-center gap-4">
          <OTPInput
            maxLength={6}
            value={alphaValue}
            onChange={(next) => {
              const upper = next.toUpperCase();
              setAlphaValue(upper);
              if (upper.length < 6) setAlphaCompleted(null);
            }}
            onComplete={(code) => setAlphaCompleted(code.toUpperCase())}
            pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
            pasteTransformer={(pasted) =>
              pasted.replace(/[^a-zA-Z0-9]/g, "").toUpperCase()
            }
            inputMode="text"
            containerClassName="group flex items-center has-[:disabled]:opacity-30"
            render={({ slots }) => (
              <div className="flex">
                {slots.map((slot, idx) => (
                  <Slot key={idx} {...slot} />
                ))}
              </div>
            )}
          />
          <p className="text-center text-xs text-muted-foreground">
            支持字母与数字（<code className="font-mono">REGEXP_ONLY_DIGITS_AND_CHARS</code>），粘贴{" "}
            <code className="font-mono">A9K-4M2</code> 会自动过滤短横线
            {alphaCompleted ? (
              <span className="ml-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                · 已完成：{alphaCompleted}
              </span>
            ) : null}
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setAlphaValue("A9K4M2");
                setAlphaCompleted("A9K4M2");
              }}
            >
              填入 A9K4M2
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setAlphaValue("");
                setAlphaCompleted(null);
              }}
            >
              清空
            </Button>
          </div>
        </div>
      )}

      {variant === "disabled" && (
        <div className="flex w-full flex-col items-center gap-3">
          <OTPInput
            maxLength={6}
            value="420819"
            disabled
            containerClassName="group flex items-center has-[:disabled]:opacity-30"
            render={({ slots }) => (
              <div className="flex items-center">
                <div className="flex">
                  {slots.slice(0, 3).map((slot, idx) => (
                    <Slot key={idx} {...slot} />
                  ))}
                </div>
                <FakeDash />
                <div className="flex">
                  {slots.slice(3).map((slot, idx) => (
                    <Slot key={idx + 3} {...slot} />
                  ))}
                </div>
              </div>
            )}
          />
          <p className="text-xs text-muted-foreground">
            disabled 态：槽位自动降透明度且原生输入不可交互
          </p>
        </div>
      )}
    </div>
  );
}
