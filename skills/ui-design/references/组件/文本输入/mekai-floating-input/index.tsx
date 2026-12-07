// 来源：https://ui.mekaigames.com/components/floating-input（mekai-ui/mekai-ui），许可证 MIT
// 移植：保留原作 floating-input.tsx 全部弹簧浮动标签、居中展开下划线、报错横向抖动与 hint/error 切换动效；将原作 theme.json 里的 ink-950/900/600/500、bone、bone-dim 类替换为同值十六进制字面量，并放在 Mekai 标志性暖深色底板上演示。
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { FloatingInput } from "./floating-input";

const VARIANTS = [
  { key: "interactive", label: "交互校验" },
  { key: "states", label: "禁用与自定义主题色" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const ERRORS = [
  "Please enter a valid email address.",
  "That email doesn't look right — missing @ domain.",
];

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("interactive");
  const [email, setEmail] = useState("");
  const [errCount, setErrCount] = useState(0);
  const [hasError, setHasError] = useState(false);

  const errorMsg = hasError ? ERRORS[errCount % ERRORS.length] : undefined;

  const triggerError = () => {
    setHasError(true);
    setErrCount((c) => c + 1);
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="w-full rounded-2xl border border-[#2e2925] bg-[#0c0a09] p-6 text-[#f4ede3] shadow-sm sm:p-8">
        {variant === "interactive" ? (
          <div className="flex flex-col gap-5">
            <FloatingInput
              label="Email address"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (hasError) setHasError(false);
              }}
              placeholder="alex@mekai.studio"
              hint="We'll only use this for build updates."
              error={errorMsg}
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={triggerError}
                className="cursor-pointer rounded-lg border border-[#ff5d5d]/40 bg-[#ff5d5d]/12 px-3 py-1.5 text-xs font-medium text-[#ff8a8a] transition-colors hover:bg-[#ff5d5d]/20"
              >
                {hasError ? "再次触发抖动" : "触发报错抖动"}
              </button>
              {hasError && (
                <button
                  type="button"
                  onClick={() => setHasError(false)}
                  className="cursor-pointer rounded-lg border border-[#2e2925] bg-[#171412] px-3 py-1.5 text-xs font-medium text-[#b9b0a4] transition-colors hover:border-[#443d37] hover:text-[#f4ede3]"
                >
                  恢复正常
                </button>
              )}
            </div>

            <FloatingInput
              label="Project handle"
              defaultValue="ashfall-2026"
              hint="Filled state keeps the label floated."
            />
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            <FloatingInput
              label="Accent color (#5eead4)"
              color="#5eead4"
              placeholder="Custom focus accent"
              hint="Supports custom color prop for label & underline."
            />
            <FloatingInput
              label="Workspace ID"
              defaultValue="ws_locked_9042"
              disabled
              hint="Read-only disabled field."
            />
          </div>
        )}
      </div>
    </div>
  );
}
