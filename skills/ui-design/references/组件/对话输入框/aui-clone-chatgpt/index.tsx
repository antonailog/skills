// 来源：https://github.com/assistant-ui/assistant-ui/blob/main/apps/docs/components/pages/examples/chatgpt.tsx · 许可证 MIT（assistant-ui/assistant-ui）
// 只移植输入框部分（EmptyState 标题 + Composer，以及对话中底部的 Composer + 免责声明）；
// @assistant-ui/react 的 ComposerPrimitive / AuiIf 换成普通元素 + local-runtime.ts 的本地 state，className 照原作
import { VariantTabs } from "@/lib/variant-tabs";
import { useState, type ComponentProps, type FC, type ReactNode } from "react";
import TextareaAutosize from "react-textarea-autosize";
import { ArrowUpIcon, AudioLines, Mic, PlusIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/ui/tooltip";
import {
  extOf,
  useLocalComposer,
  type LocalAttachment,
  type LocalComposer,
} from "./local-runtime";

/** assistant-ui 的 TooltipIconButton：ghost 图标按钮 + 提示 + sr-only 文案 */
const TooltipIconButton: FC<
  ComponentProps<typeof Button> & {
    tooltip: string;
    side?: "top" | "bottom" | "left" | "right";
  }
> = ({ children, tooltip, side = "bottom", className, ...rest }) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <Button
        variant="ghost"
        size="icon"
        {...rest}
        className={cn("size-6 p-1", className)}
      >
        {children}
        <span className="sr-only">{tooltip}</span>
      </Button>
    </TooltipTrigger>
    <TooltipContent side={side}>{tooltip}</TooltipContent>
  </Tooltip>
);

const Composer: FC<{ placeholder: string; c: LocalComposer }> = ({
  placeholder,
  c,
}) => {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        c.send();
      }}
      className="group/composer flex w-full flex-col rounded-[28px] border border-[#e5e5e5] bg-white px-2 py-2 focus-within:border-[#d0d0d0] dark:border-transparent dark:bg-[#212121] dark:focus-within:border-transparent"
    >
      <input
        ref={c.fileInput}
        type="file"
        multiple
        hidden
        onChange={(event) => {
          c.addFiles(event.target.files);
          event.target.value = "";
        }}
      />
      {c.attachments.length > 0 && (
        <div className="flex flex-row flex-wrap gap-2 px-1 pt-1 pb-2">
          {c.attachments.map((a) => (
            <ChatGPTAttachmentUI
              key={a.id}
              attachment={a}
              onRemove={() => c.removeAttachment(a.id)}
            />
          ))}
        </div>
      )}

      <div className="flex items-end gap-1">
        <TooltipIconButton
          type="button"
          tooltip="Add photos & files"
          side="top"
          aria-label="Add attachment"
          onClick={c.addAttachment}
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-[#5d5d5d] transition-colors hover:bg-black/[0.07] hover:text-[#5d5d5d] dark:text-[#cdcdcd] dark:hover:bg-white/15 dark:hover:text-[#cdcdcd]"
        >
          <PlusIcon size={20} />
        </TooltipIconButton>

        {/* 原作有 autoFocus；候选页一次渲染 25 个组件，自动聚焦会把页面滚过来，这里去掉 */}
        <TextareaAutosize
          placeholder={placeholder}
          rows={1}
          value={c.text}
          onChange={(event) => c.setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.shiftKey) return;
            if (event.nativeEvent.isComposing) return;
            event.preventDefault();
            c.send();
          }}
          className="max-h-52 min-h-9 flex-1 resize-none bg-transparent py-1.5 pr-2 pl-1 text-base text-[#0d0d0d] outline-none placeholder:text-[#8e8e8e] dark:text-[#ececec] dark:placeholder:text-[#8e8e8e]"
        />

        <div className="flex shrink-0 items-center gap-1">
          <ComposerPrimaryAction c={c} />
        </div>
      </div>
    </form>
  );
};

const ComposerPrimaryAction: FC<{ c: LocalComposer }> = ({ c }) => {
  return (
    <div className="flex items-center gap-1">
      {c.isRunning && (
        <button
          type="button"
          aria-label="Stop generating"
          onClick={c.cancel}
          className="flex size-9 items-center justify-center rounded-full bg-[#0d0d0d] text-white dark:bg-white dark:text-black"
        >
          <div className="size-2.5 rounded-[2px] bg-current" />
        </button>
      )}

      {!c.isRunning && c.dictating && (
        <button
          type="button"
          onClick={c.stopDictation}
          className="flex size-9 items-center justify-center rounded-full bg-[#0d0d0d] text-white dark:bg-white dark:text-black"
          aria-label="Stop dictation"
        >
          <div className="size-2.5 animate-pulse rounded-[2px] bg-current" />
        </button>
      )}

      {!c.isRunning && !c.dictating && !c.isEmpty && (
        <button
          type="submit"
          aria-label="Send message"
          className="flex size-9 items-center justify-center rounded-full bg-[#0d0d0d] text-white transition-opacity disabled:opacity-30 dark:bg-white dark:text-black"
        >
          <ArrowUpIcon className="size-6" />
        </button>
      )}

      {!c.isRunning && !c.dictating && c.isEmpty && (
        <>
          <TooltipIconButton
            type="button"
            tooltip="Dictate"
            side="top"
            aria-label="Dictate"
            onClick={c.dictate}
            className="flex size-9 items-center justify-center rounded-full text-[#5d5d5d] transition-colors hover:bg-black/[0.07] hover:text-[#5d5d5d] dark:text-[#cdcdcd] dark:hover:bg-white/15 dark:hover:text-[#cdcdcd]"
          >
            <Mic className="size-5" />
          </TooltipIconButton>

          <TooltipIconButton
            type="button"
            tooltip="Use voice mode"
            side="top"
            aria-hidden="true"
            tabIndex={-1}
            className="flex size-9 items-center justify-center rounded-full bg-[#0d0d0d] text-white hover:bg-[#0d0d0d] dark:bg-white dark:text-black dark:hover:bg-white"
          >
            <AudioLines className="size-5" />
          </TooltipIconButton>
        </>
      )}
    </div>
  );
};

const ChatGPTAttachmentUI: FC<{
  attachment: LocalAttachment;
  onRemove: () => void;
}> = ({ attachment, onRemove }) => {
  const src = attachment.src;
  return (
    <div className="group/attachment relative">
      <div className="bg-secondary flex items-center gap-2 overflow-hidden rounded-2xl border dark:bg-white/5">
        {attachment.type === "image" ? (
          src ? (
            <img
              className="size-32 rounded-md object-cover"
              alt="Attachment"
              src={src}
            />
          ) : (
            <div className="flex h-full w-12 items-center justify-center rounded-md">
              <span className="text-xs">{extOf(attachment.name)}</span>
            </div>
          )
        ) : (
          <div className="bg-background flex h-full w-12 items-center justify-center rounded-[9px] text-[#6b6b6b] dark:bg-[#3a3a3a] dark:text-[#9a9a9a]">
            <span className="text-xs">{extOf(attachment.name)}</span>
          </div>
        )}
      </div>
      <button
        type="button"
        aria-label="Remove attachment"
        onClick={onRemove}
        className="absolute -top-1.5 -right-1.5 flex size-7 items-center justify-center rounded-full border border-[#e5e5e5] bg-white text-[#6b6b6b] transition-all hover:bg-[#f5f5f5] hover:text-[#0d0d0d] dark:border-[#3a3a3a] dark:bg-[#1a1a1a] dark:text-[#9a9a9a] dark:hover:bg-[#252525] dark:hover:text-white"
      >
        <XIcon className="size-5" />
      </button>
    </div>
  );
};

const MODES = [
  { key: "empty", label: "首屏" },
  { key: "thread", label: "对话中" },
] as const;

function Segmented({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: (typeof MODES)[number]["key"]) => void;
}) {
  return (
    <VariantTabs items={MODES} value={value} onChange={onChange} className="mx-auto" />
  );
}

function Frame({ children }: { children: ReactNode }) {
  // ThreadPrimitive.Root 的底色和字色
  return (
    <div className="flex min-h-80 flex-col items-stretch overflow-hidden rounded-xl bg-white px-4 text-[#0d0d0d] dark:bg-black dark:text-[#ececec]">
      {children}
    </div>
  );
}

export default function Demo() {
  const [mode, setMode] = useState<"empty" | "thread">("empty");
  const c = useLocalComposer();

  return (
    <TooltipProvider>
      <div className="flex w-full flex-col gap-4">
        <Segmented value={mode} onChange={setMode} />
        <Frame>
          {mode === "empty" ? (
            // EmptyState
            <div className="flex grow flex-col items-center justify-center px-4 py-10">
              <div className="mx-auto flex w-full max-w-3xl flex-col items-stretch gap-6">
                <p className="text-center text-2xl leading-7 font-normal text-[#0d0d0d] dark:text-[#ececec]">
                  Where should we begin?
                </p>
                <Composer placeholder="Ask anything" c={c} />
              </div>
            </div>
          ) : (
            // ThreadPrimitive.ViewportFooter
            <div className="mx-auto mt-auto flex w-full max-w-3xl flex-col gap-2 overflow-visible rounded-t-3xl bg-white pb-2 dark:bg-black">
              <Composer placeholder="Ask anything" c={c} />
              <p className="text-center text-xs text-[#5d5d5d] dark:text-[#afafaf]">
                ChatGPT can make mistakes. Check important info.
              </p>
            </div>
          )}
        </Frame>
      </div>
    </TooltipProvider>
  );
}
