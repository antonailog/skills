// https://ui.shadcn.com/docs/components/input-otp | MIT (shadcn-ui/ui)
// 移植改动：按原作 new-york-v4 源码移植 InputOTP 原语（补齐带前缀的 caret-blink keyframes），合并官方 4 组演示并补充 aria-invalid 与 disabled 状态切换。
import * as React from "react";
import { REGEXP_ONLY_DIGITS_AND_CHARS } from "input-otp";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "./input-otp";

const VARIANTS = [
  { key: "demo", label: "默认 (3-3)" },
  { key: "separator", label: "分隔符 (2-2-2)" },
  { key: "pattern", label: "字母+数字" },
  { key: "controlled", label: "受控与状态" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function ShadcnInputOtpDemo() {
  const [variant, setVariant] = React.useState<Variant>("demo");
  const [controlledValue, setControlledValue] = React.useState("");
  const [invalid, setInvalid] = React.useState(false);
  const [disabled, setDisabled] = React.useState(false);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-5">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "demo" && (
        <InputOTP maxLength={6}>
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
      )}

      {variant === "separator" && (
        <InputOTP maxLength={6}>
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
      )}

      {variant === "pattern" && (
        <div className="flex flex-col items-center gap-2">
          <InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS_AND_CHARS}>
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
          <p className="text-xs text-muted-foreground">
            pattern: <code className="font-mono">REGEXP_ONLY_DIGITS_AND_CHARS</code>
          </p>
        </div>
      )}

      {variant === "controlled" && (
        <div className="flex flex-col items-center gap-3">
          <InputOTP
            maxLength={6}
            value={controlledValue}
            onChange={(val) => setControlledValue(val)}
            disabled={disabled}
          >
            <InputOTPGroup>
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  aria-invalid={invalid || undefined}
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
          <div className="text-center text-sm text-muted-foreground">
            {controlledValue === "" ? (
              <>Enter your one-time password.</>
            ) : (
              <>
                You entered:{" "}
                <span className="font-medium text-foreground">{controlledValue}</span>
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              type="button"
              variant={invalid ? "destructive" : "outline"}
              size="sm"
              onClick={() => setInvalid((v) => !v)}
            >
              {invalid ? "报错态：开" : "报错态：关"}
            </Button>
            <Button
              type="button"
              variant={disabled ? "secondary" : "outline"}
              size="sm"
              onClick={() => setDisabled((v) => !v)}
            >
              {disabled ? "禁用态：开" : "禁用态：关"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setControlledValue("123456");
              }}
            >
              填入 123456
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setControlledValue("")}
            >
              清空
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
