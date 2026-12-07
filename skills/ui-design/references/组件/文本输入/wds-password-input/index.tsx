// 来源：https://wds-shadcn-registry.netlify.app/components/password-input/ （MIT，WebDevSimplified/wds-shadcn-registry）
// 移植改动：将 @/components/ui/* 改为 @/ui/*；因 @zxcvbn-ts/language-common 与 @zxcvbn-ts/language-en 未安装，用本地轻量 zxcvbn-data.ts 提供英文提示、QWERTY 键盘图与常用弱密码词典配合 @zxcvbn-ts/core 真跑熵值评估。

import { useId, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Label } from "@/ui/label";
import {
  PasswordInput,
  PasswordInputStrengthChecker,
} from "./password-input";

const PRESETS = [
  { key: "common", label: "常见弱密码", value: "password123" },
  { key: "keyboard", label: "键盘模式", value: "qwerty2025" },
  { key: "strong", label: "较强", value: "Misty#Harbor7" },
  { key: "very-strong", label: "极强", value: "V9!kP2@tL8#mQ4$x" },
  { key: "empty", label: "空白", value: "" },
] as const;

type PresetKey = (typeof PRESETS)[number]["key"];

export default function WdsPasswordInputDemo() {
  const [preset, setPreset] = useState<PresetKey>("common");
  const [value, setValue] = useState<string>(PRESETS[0].value);
  const id = useId();

  const handlePreset = (key: PresetKey) => {
    setPreset(key);
    const found = PRESETS.find((p) => p.key === key);
    if (found) setValue(found.value);
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={PRESETS} value={preset} onChange={handlePreset} />

      <div className="w-full max-w-sm space-y-2">
        <Label htmlFor={id}>Password</Label>
        <PasswordInput
          id={id}
          placeholder="Enter password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        >
          <PasswordInputStrengthChecker />
        </PasswordInput>
      </div>
    </div>
  );
}
