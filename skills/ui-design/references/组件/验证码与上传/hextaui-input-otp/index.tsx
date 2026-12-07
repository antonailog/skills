// https://hextaui.com/docs/input-otp | MIT (preetsuthar17/HextaUI 开源免费仓，非 Pro 区块)
// 移植改动：按原作移植基于 @base-ui/react/otp-field 的 InputOTP 与 motion.ts；在作用域 CSS 内补齐带 hextaui-input-otp- 前缀的 shake/wave/pulse/pop 动画及 --hextaui-hairline 变量；Demo 还原官方级联填充、四态反馈与布局/尺寸/掩码/RTL 切换。
import * as React from "react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
  type InputOTPSize,
  type InputOTPStatus,
  type InputOTPVariant,
} from "./input-otp";

const VARIANTS = [
  { key: "animated", label: "级联填充" },
  { key: "status", label: "多状态反馈" },
  { key: "options", label: "布局·掩码·RTL" },
] as const;

type DemoVariant = (typeof VARIANTS)[number]["key"];

const STATUSES: InputOTPStatus[] = ["idle", "loading", "success", "error"];
const SIZES: InputOTPSize[] = ["sm", "default", "lg"];

export default function HextauiInputOtpDemo() {
  const [demoVariant, setDemoVariant] = React.useState<DemoVariant>("animated");

  // Animated demo state
  const [animValue, setAnimValue] = React.useState("");

  // Status demo state
  const [status, setStatus] = React.useState<InputOTPStatus>("loading");

  // Options demo state
  const [slotVariant, setSlotVariant] =
    React.useState<InputOTPVariant>("joined");
  const [size, setSize] = React.useState<InputOTPSize>("default");
  const [mask, setMask] = React.useState(false);
  const [rtl, setRtl] = React.useState(false);
  const [disabled, setDisabled] = React.useState(false);
  const [optValue, setOptValue] = React.useState("4829");

  return (
    <div className="hextaui-input-otp-scope mx-auto flex w-full max-w-md flex-col items-center gap-5">
      <VariantTabs
        items={VARIANTS}
        value={demoVariant}
        onChange={setDemoVariant}
      />

      {demoVariant === "animated" && (
        <div className="flex max-w-full min-w-0 flex-col items-center gap-4">
          <InputOTP
            length={6}
            variant="separate"
            animated
            value={animValue}
            onValueChange={setAnimValue}
            aria-label="Verification code"
          >
            <InputOTPGroup>
              <InputOTPSlot />
              <InputOTPSlot />
              <InputOTPSlot />
            </InputOTPGroup>
            <InputOTPSeparator />
            <InputOTPGroup>
              <InputOTPSlot />
              <InputOTPSlot />
              <InputOTPSlot />
            </InputOTPGroup>
          </InputOTP>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAnimValue("482913")}
            >
              Fill code
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setAnimValue("")}
            >
              Clear
            </Button>
          </div>
        </div>
      )}

      {demoVariant === "status" && (
        <div className="flex max-w-full min-w-0 flex-col items-center gap-4">
          <InputOTP
            length={6}
            variant="separate"
            animated
            status={status}
            defaultValue="381904"
            aria-label="Verification code"
          >
            <InputOTPGroup>
              <InputOTPSlot />
              <InputOTPSlot />
              <InputOTPSlot />
              <InputOTPSlot />
              <InputOTPSlot />
              <InputOTPSlot />
            </InputOTPGroup>
          </InputOTP>
          <div
            role="group"
            aria-label="Status"
            className="inline-flex items-center rounded-lg border border-border bg-muted/50 p-0.5"
          >
            {STATUSES.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={status === item}
                onClick={() => setStatus(item)}
                className={cn(
                  "cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors",
                  status === item
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      )}

      {demoVariant === "options" && (
        <div className="flex max-w-full min-w-0 flex-col items-center gap-4">
          <div dir={rtl ? "rtl" : "ltr"}>
            <InputOTP
              length={6}
              variant={slotVariant}
              size={size}
              mask={mask}
              disabled={disabled}
              animated
              value={optValue}
              onValueChange={setOptValue}
              aria-label="Verification code"
            >
              <InputOTPGroup>
                <InputOTPSlot />
                <InputOTPSlot />
                <InputOTPSlot />
              </InputOTPGroup>
              <InputOTPSeparator />
              <InputOTPGroup>
                <InputOTPSlot />
                <InputOTPSlot />
                <InputOTPSlot />
              </InputOTPGroup>
            </InputOTP>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setSlotVariant((v) => (v === "joined" ? "separate" : "joined"))
              }
            >
              形态：{slotVariant}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setSize(
                  (s) => SIZES[(SIZES.indexOf(s) + 1) % SIZES.length],
                )
              }
            >
              尺寸：{size}
            </Button>
            <Button
              type="button"
              variant={mask ? "secondary" : "outline"}
              size="sm"
              onClick={() => setMask((m) => !m)}
            >
              掩码：{mask ? "开" : "关"}
            </Button>
            <Button
              type="button"
              variant={rtl ? "secondary" : "outline"}
              size="sm"
              onClick={() => setRtl((r) => !r)}
            >
              方向：{rtl ? "RTL" : "LTR"}
            </Button>
            <Button
              type="button"
              variant={disabled ? "secondary" : "outline"}
              size="sm"
              onClick={() => setDisabled((d) => !d)}
            >
              禁用：{disabled ? "开" : "关"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
