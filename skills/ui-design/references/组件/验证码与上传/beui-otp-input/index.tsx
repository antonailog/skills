// https://beui.dev/components/blocks/otp-input | MIT (starc007/ui-components)
// 移植改动：按原作完整移植 otp-input.tsx、ease.ts、i18n.tsx；将原作未定义变量 border-border-strong 映射为 border-foreground/30 并补充 bg-background 底色；Demo 提供自动校验闭环（成功勾画 / 错码抖动）、掩码与禁用态。
import { useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { OTPInput, type OTPStatus } from "./otp-input";

const VALID_CODE = "123456";

const VARIANTS = [
  { key: "interactive", label: "交互校验" },
  { key: "masked", label: "掩码模式" },
  { key: "disabled", label: "禁用态" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function BeuiOtpInputDemo() {
  const [variant, setVariant] = useState<Variant>("interactive");
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<OTPStatus>("idle");
  const [verifying, setVerifying] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const verifyCode = (code: string) => {
    clearTimeout(timerRef.current);
    setVerifying(true);
    setStatus("idle");
    timerRef.current = setTimeout(() => {
      setVerifying(false);
      setStatus(code === VALID_CODE ? "success" : "error");
    }, 550);
  };

  const reset = () => {
    clearTimeout(timerRef.current);
    setVerifying(false);
    setValue("");
    setStatus("idle");
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-5 px-8">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "interactive" && (
        <div className="flex flex-col items-center gap-4">
          <OTPInput
            label="Verification code"
            value={value}
            onChange={(next) => {
              setValue(next);
              if (status !== "idle") setStatus("idle");
            }}
            onComplete={verifyCode}
            status={status}
            hint={
              verifying
                ? "Verifying code..."
                : `Enter ${VALID_CODE} to verify, or any other 6 digits to see error shake.`
            }
            successMessage="Code verified."
            errorMessage="Incorrect code. Try 123456."
            disabled={verifying}
          />

          {verifying && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <LoaderCircle className="size-3.5 animate-spin" />
              <span>Verifying...</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={verifying}
              onClick={() => {
                setValue(VALID_CODE);
                verifyCode(VALID_CODE);
              }}
            >
              填入正确 123456
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={verifying}
              onClick={() => {
                setValue("999999");
                verifyCode("999999");
              }}
            >
              填入错码 999999
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={reset}>
              清空
            </Button>
          </div>
        </div>
      )}

      {variant === "masked" && (
        <OTPInput
          label="Security PIN"
          mask
          defaultValue="4829"
          hint="Typed digits are rendered as dots while rolling in."
        />
      )}

      {variant === "disabled" && (
        <OTPInput
          label="Verification code"
          disabled
          defaultValue="482913"
          hint="Disabled state dims all slots and blocks keyboard input."
        />
      )}
    </div>
  );
}
