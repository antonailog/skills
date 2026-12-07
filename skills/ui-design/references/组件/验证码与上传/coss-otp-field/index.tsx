// https://coss.com/ui/docs/components/otp-field | MIT (cosscom/ui)
// 移植改动：按原作移植基于 @base-ui/react/otp-field 的 OTPField 与三组官方示例（自动校验 p-otp-field-7、分隔符 p-otp-field-3、圆点掩码 p-otp-field-10），补充轻量 Base UI Field 封装与尺寸/禁用切换。
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "./field";
import { OTPField, OTPFieldInput, OTPFieldSeparator } from "./otp-field";

const OTP_LENGTH = 6;
const GROUP_LENGTH = 3;
const OTP_SLOT_KEYS = Array.from(
  { length: OTP_LENGTH },
  (_, i) => `otp-slot-${i}`,
);

const VARIANTS = [
  { key: "validation", label: "自动校验" },
  { key: "separator", label: "3-3 分隔" },
  { key: "masked", label: "圆点掩码" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function CossOtpFieldDemo() {
  const [variant, setVariant] = useState<Variant>("validation");
  const [value, setValue] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [size, setSize] = useState<"default" | "lg">("default");
  const [disabled, setDisabled] = useState(false);

  const valid = value.length === OTP_LENGTH && value === "123456";

  const applyValidationValue = (nextValue: string) => {
    setValue(nextValue);
    setInvalid(
      nextValue.length === OTP_LENGTH ? nextValue !== "123456" : false,
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-5">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "validation" && (
        <div className="flex flex-col items-center gap-4">
          <Field className="items-center">
            <FieldLabel>Verification code</FieldLabel>
            <OTPField
              length={OTP_LENGTH}
              onValueChange={applyValidationValue}
              value={value}
            >
              {OTP_SLOT_KEYS.map((slotKey, index) => (
                <OTPFieldInput
                  key={slotKey}
                  aria-invalid={invalid || undefined}
                  aria-label={`Character ${index + 1} of ${OTP_LENGTH}`}
                />
              ))}
            </OTPField>
            {!valid && !invalid && (
              <FieldDescription>
                Enter <code className="font-mono text-foreground">123456</code> to
                pass validation.
              </FieldDescription>
            )}
            {invalid && <FieldError match>Code must be 123456.</FieldError>}
            {valid && (
              <FieldDescription className="text-emerald-600 dark:text-emerald-400">
                Code verified.
              </FieldDescription>
            )}
          </Field>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => applyValidationValue("123456")}
            >
              填入 123456（通过）
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => applyValidationValue("654321")}
            >
              填入 654321（报错）
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => applyValidationValue("")}
            >
              清空
            </Button>
          </div>
        </div>
      )}

      {variant === "separator" && (
        <div className="flex flex-col items-center gap-4">
          <Field className="items-center">
            <FieldLabel className="sr-only">Verification code</FieldLabel>
            <OTPField length={OTP_LENGTH} size={size} disabled={disabled}>
              {OTP_SLOT_KEYS.slice(0, GROUP_LENGTH).map((slotKey, index) => (
                <OTPFieldInput
                  key={slotKey}
                  aria-label={
                    index === 0
                      ? undefined
                      : `Character ${index + 1} of ${OTP_LENGTH}`
                  }
                />
              ))}
              <OTPFieldSeparator />
              {OTP_SLOT_KEYS.slice(GROUP_LENGTH).map((slotKey, index) => (
                <OTPFieldInput
                  key={slotKey}
                  aria-label={`Character ${index + GROUP_LENGTH + 1} of ${OTP_LENGTH}`}
                />
              ))}
            </OTPField>
          </Field>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSize((s) => (s === "default" ? "lg" : "default"))}
            >
              尺寸：{size}
            </Button>
            <Button
              type="button"
              variant={disabled ? "secondary" : "outline"}
              size="sm"
              onClick={() => setDisabled((d) => !d)}
            >
              {disabled ? "禁用态：开" : "禁用态：关"}
            </Button>
          </div>
        </div>
      )}

      {variant === "masked" && (
        <Field className="items-center">
          <FieldLabel>Access code</FieldLabel>
          <OTPField length={OTP_LENGTH} mask defaultValue="4829">
            {OTP_SLOT_KEYS.map((slotKey, index) => (
              <OTPFieldInput
                key={slotKey}
                aria-label={`Character ${index + 1} of ${OTP_LENGTH}`}
              />
            ))}
          </OTPField>
          <FieldDescription>
            Use <code className="font-mono text-foreground">mask</code> to obscure
            the code on shared screens.
          </FieldDescription>
        </Field>
      )}
    </div>
  );
}
