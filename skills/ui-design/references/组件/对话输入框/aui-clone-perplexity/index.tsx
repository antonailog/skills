// 来源：https://github.com/assistant-ui/assistant-ui/blob/main/apps/docs/components/pages/examples/perplexity.tsx · 许可证 MIT（assistant-ui/assistant-ui）
// 只移植输入框部分（首屏 perplexity 字标 + 「Ask anything...」，对话中底部「Ask a follow-up...」）；
// @assistant-ui/react 的 ComposerPrimitive / AuiIf 换成普通元素 + local-runtime.ts 的本地 state，className 照原作
import { VariantTabs } from "@/lib/variant-tabs";
import { useState, type CSSProperties, type FC, type ReactNode } from "react";
import TextareaAutosize from "react-textarea-autosize";
import {
  ArrowRight,
  AudioLines,
  CheckIcon,
  ChevronDownIcon,
  FileIcon,
  Plus,
  Search,
  Sparkles,
  Square,
  Telescope,
  XIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import {
  useLocalComposer,
  type LocalAttachment,
  type LocalComposer,
} from "./local-runtime";

const composerPrimaryActionClassName =
  "absolute inset-0 flex items-center justify-center rounded-full transition-all duration-200 ease-out";

const composerPrimaryActionColorsClassName =
  "bg-[#25211c] text-[#f8f5f0] hover:bg-[#171411] dark:bg-[#f5f2ed] dark:text-[#1b1713] dark:hover:bg-white";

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
      className="group/composer mx-auto flex w-full max-w-(--thread-max-width) flex-col rounded-3xl border border-[#d7d0c5] bg-[#fcfbf8] transition-colors focus-within:border-[#b8b0a5] dark:border-[#4a433b] dark:bg-[#23211f] dark:focus-within:border-[#6a6258]"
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
        <div className="flex flex-wrap gap-2 px-4 pt-4">
          {c.attachments.map((a) => (
            <AttachmentPreview
              key={a.id}
              attachment={a}
              onRemove={() => c.removeAttachment(a.id)}
            />
          ))}
        </div>
      )}

      <TextareaAutosize
        rows={2}
        placeholder={placeholder}
        value={c.text}
        onChange={(event) => c.setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.shiftKey) return;
          if (event.nativeEvent.isComposing) return;
          event.preventDefault();
          c.send();
        }}
        className="min-h-20 w-full resize-none bg-transparent px-5 pt-4 pb-0 text-[1.05rem] leading-7 outline-none placeholder:text-[#8a8176] dark:placeholder:text-[#918a82]"
      />

      <div className="flex items-center justify-between gap-2 px-3 pt-0.5 pb-3">
        <div className="flex min-w-0 items-center gap-1.5">
          <button
            type="button"
            onClick={c.addAttachment}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-[#6f675d] transition-colors hover:bg-[#f2ede6] hover:text-[#1f1b17] dark:text-[#a39c93] dark:hover:bg-[#2b2825] dark:hover:text-[#f5f2ed]"
            aria-label="Add attachment"
          >
            <Plus className="size-4.5" />
          </button>
          <SearchModePicker />
        </div>

        <div className="flex items-center gap-1">
          <ModelPicker />
          <ComposerPrimaryAction c={c} />
        </div>
      </div>
    </form>
  );
};

const ComposerPrimaryAction: FC<{ c: LocalComposer }> = ({ c }) => {
  return (
    <div className="relative size-10 shrink-0">
      {c.isRunning && (
        <button
          type="button"
          aria-label="Stop generating"
          onClick={c.cancel}
          className={cn(
            composerPrimaryActionClassName,
            composerPrimaryActionColorsClassName,
          )}
        >
          <Square className="size-3.5 fill-current" />
        </button>
      )}

      {!c.isRunning && c.dictating && (
        <button
          type="button"
          aria-label="Stop dictation"
          onClick={c.stopDictation}
          className={cn(
            composerPrimaryActionClassName,
            composerPrimaryActionColorsClassName,
          )}
        >
          <Square className="size-3.5 animate-pulse fill-current" />
        </button>
      )}

      {!c.isRunning && !c.dictating && !c.isEmpty && (
        <button
          type="submit"
          aria-label="Send message"
          className={cn(
            composerPrimaryActionClassName,
            composerPrimaryActionColorsClassName,
          )}
        >
          <ArrowRight className="size-5" />
        </button>
      )}

      {!c.isRunning && !c.dictating && c.isEmpty && (
        <button
          type="button"
          aria-label="Dictate"
          onClick={c.dictate}
          className={cn(
            composerPrimaryActionClassName,
            composerPrimaryActionColorsClassName,
          )}
        >
          <AudioLines className="size-5" />
        </button>
      )}
    </div>
  );
};

const SEARCH_MODES = [
  {
    id: "search",
    name: "Search",
    description: "Fast answers to everyday questions",
    Icon: Search,
  },
  {
    id: "research",
    name: "Research",
    description: "In-depth reports on complex topics",
    Icon: Telescope,
  },
  {
    id: "labs",
    name: "Labs",
    description: "Apps, slides, and dashboards",
    Icon: Sparkles,
  },
];

const SearchModePicker: FC = () => {
  const [mode, setMode] = useState(SEARCH_MODES[0]!.id);
  const current = SEARCH_MODES.find((m) => m.id === mode) ?? SEARCH_MODES[0]!;
  const CurrentIcon = current.Icon;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex h-8 items-center gap-1.5 rounded-full border border-[#e0d8cb] bg-[#f5f1eb] px-3 text-sm text-[#3a342d] transition-colors hover:bg-[#ede6dd] dark:border-[#3a342f] dark:bg-[#2a2724] dark:text-[#e6dfd5] dark:hover:bg-[#332f2c]">
        <CurrentIcon className="size-3.5" />
        <span>{current.name}</span>
        <ChevronDownIcon className="size-3.5 opacity-70" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-64">
        {SEARCH_MODES.map(({ id, name, description, Icon }) => (
          <DropdownMenuItem
            key={id}
            onClick={() => setMode(id)}
            className="flex items-start gap-3"
          >
            <span className="mt-0.5 flex size-4 items-center justify-center text-[#1f1b17] dark:text-[#f5f2ed]">
              {id === mode ? <CheckIcon /> : <Icon className="size-3.5" />}
            </span>
            <span className="flex flex-1 flex-col">
              <span className="text-foreground text-sm">{name}</span>
              <span className="text-muted-foreground text-xs">
                {description}
              </span>
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const PERPLEXITY_MODELS = [
  { id: "best", name: "Best", description: "Auto-pick the best model" },
  { id: "sonar", name: "Sonar", description: "Perplexity's fast model" },
  { id: "claude", name: "Claude Sonnet 5", description: "Anthropic" },
  { id: "gpt-6", name: "GPT-6", description: "OpenAI" },
  { id: "gemini", name: "Gemini 3.1 Pro", description: "Google" },
];

const ModelPicker: FC = () => {
  const [model, setModel] = useState(PERPLEXITY_MODELS[0]!.id);
  const current =
    PERPLEXITY_MODELS.find((m) => m.id === model) ?? PERPLEXITY_MODELS[0]!;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="hidden h-8 items-center gap-1 rounded-full px-2.5 text-sm text-[#746c62] transition-colors hover:bg-[#f2ede6] hover:text-[#1f1b17] sm:flex dark:text-[#a19a91] dark:hover:bg-[#2b2825] dark:hover:text-[#f5f2ed]">
        <span>{current.name}</span>
        <ChevronDownIcon className="size-4 opacity-70" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-60">
        {PERPLEXITY_MODELS.map((m) => (
          <DropdownMenuItem
            key={m.id}
            onClick={() => setModel(m.id)}
            className="flex items-start gap-3"
          >
            <span className="mt-0.5 flex size-4 items-center justify-center text-[#1f1b17] dark:text-[#f5f2ed]">
              {m.id === model ? <CheckIcon /> : null}
            </span>
            <span className="flex flex-1 flex-col">
              <span className="text-foreground text-sm">{m.name}</span>
              <span className="text-muted-foreground text-xs">
                {m.description}
              </span>
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const TYPE_LABEL: Record<LocalAttachment["type"], string> = {
  image: "Image",
  document: "Document",
  file: "File",
};

const AttachmentPreview: FC<{
  attachment: LocalAttachment;
  onRemove: () => void;
}> = ({ attachment, onRemove }) => {
  const src = attachment.src;

  return (
    <div className="group/attachment relative">
      <div className="flex max-w-65 items-center gap-3 rounded-2xl border border-[#e3dbcf] bg-[#f5f1eb] py-2 pr-3 pl-2 transition-colors hover:bg-[#efe8de] dark:border-[#3a342f] dark:bg-[#2a2724] dark:hover:bg-[#302c29]">
        <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#fffdfa] text-[#6f675d] dark:bg-[#201d1b] dark:text-[#a59f96]">
          {src ? (
            <img
              src={src}
              alt="Attachment"
              className="size-full object-cover"
            />
          ) : (
            <FileIcon className="size-4" />
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm leading-5 text-[#2d2822] dark:text-[#f3efe9]">
            {attachment.name}
          </p>
          <p className="text-xs text-[#7d7469] dark:text-[#9d968d]">
            <span>{TYPE_LABEL[attachment.type]}</span>
          </p>
        </div>
      </div>

      <button
        type="button"
        aria-label="Remove attachment"
        onClick={onRemove}
        className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-[#ede6dd] text-[#5f574d] opacity-0 transition-all group-hover/attachment:opacity-100 hover:bg-[#dfd5c8] dark:bg-[#3a342f] dark:text-[#d4ccc2] dark:hover:bg-[#4a433b]"
      >
        <XIcon className="size-3.5" />
      </button>
    </div>
  );
};

const MODES = [
  { key: "empty", label: "首屏" },
  { key: "thread", label: "追问" },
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
  // ThreadPrimitive.Root 的底色、字色和 --thread-max-width
  return (
    <div
      className="flex min-h-80 flex-col overflow-hidden rounded-xl bg-[#f6f2ec] text-[#1f1b17] dark:bg-[#171615] dark:text-[#f5f2ed]"
      style={{ ["--thread-max-width" as string]: "40rem" } as CSSProperties}
    >
      {children}
    </div>
  );
}

export default function Demo() {
  const [mode, setMode] = useState<"empty" | "thread">("empty");
  const c = useLocalComposer();

  return (
    <div className="flex w-full flex-col gap-4">
      <Segmented value={mode} onChange={setMode} />
      <Frame>
        {mode === "empty" ? (
          // EmptyState
          <div className="flex grow flex-col justify-center px-4 py-10">
            <div className="mx-auto w-full max-w-(--thread-max-width)">
              <p className="font-display mb-8 text-center text-5xl leading-none tracking-[-0.06em] text-[#25211c] sm:text-[3.1rem] dark:text-[#f5f2ed]">
                perplexity
              </p>
              <Composer placeholder="Ask anything..." c={c} />
            </div>
          </div>
        ) : (
          // ThreadPrimitive.ViewportFooter
          <div className="mx-auto mt-auto w-full max-w-(--thread-max-width) bg-linear-to-b from-transparent via-[#f6f2ec]/85 to-[#f6f2ec] px-4 pt-6 pb-4 dark:via-[#171615]/85 dark:to-[#171615]">
            <Composer placeholder="Ask a follow-up..." c={c} />
          </div>
        )}
      </Frame>
    </div>
  );
}
