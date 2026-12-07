// 来源：https://www.cult-ui.com/r/prompt-composer.json （nolly-studio/cult-ui；演示 https://www.cult-ui.com/docs/components/prompt-composer ）· 许可证：MIT
// Demo 照原作 prompt-composer-demo.tsx：⌘/Ctrl+Enter 发送，加载 4.2 秒（原作没有停止键）。
// 原作附件按钮在演示里是空操作，这里接本地文件选择框；原作没有附件标签，所以选完不显示。
import { useRef, useState } from "react";
import { PromptComposer } from "./prompt-composer";

const MOCK_LOADING_MS = 4200;

const LOADING_STAGGER_SEC = 0.044;
const LOADING_CHAR_DURATION_SEC = 0.42;

export default function Demo() {
  const [value, setValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <main className="relative flex w-full flex-col items-center justify-center">
      <div aria-hidden className="pointer-events-none absolute inset-0" />
      <div className="relative z-10 w-full max-w-2xl space-y-6">
        <div className="text-center">
          <h2 className="text-balance font-semibold text-2xl text-foreground">Animated composer</h2>
          <p className="mt-2 text-pretty text-muted-foreground text-sm">
            Multi-line message field with send on ⌘ or Ctrl+Enter, loading line animation while sending, and an
            optional attachment affordance.
          </p>
        </div>
        <PromptComposer
          isLoading={isLoading}
          loadingCharDurationSec={LOADING_CHAR_DURATION_SEC}
          loadingStaggerSec={LOADING_STAGGER_SEC}
          loadingText="Sending…"
          onAttach={() => fileRef.current?.click()}
          onChange={(e) => setValue(e.target.value)}
          onSend={() => {
            if (!value.trim() || isLoading) {
              return;
            }
            setIsLoading(true);
            window.setTimeout(() => {
              setIsLoading(false);
              setValue("");
            }, MOCK_LOADING_MS);
          }}
          value={value}
        />
        <input ref={fileRef} type="file" multiple hidden />
      </div>
    </main>
  );
}
