// 来源：https://github.com/assistant-ui/assistant-ui/blob/main/packages/ui/src/components/react/assistant-ui/elements/composer.tsx
//（演示：apps/docs/components/demo/elements/composer*.tsx、mobile-composer.tsx）· 许可证 MIT（assistant-ui/assistant-ui）
import { VariantTabs } from "@/lib/variant-tabs";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  BookOpenIcon,
  GitBranchIcon,
  SearchIcon,
  SparklesIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Composer,
  ComposerActions,
  ComposerAttachButton,
  ComposerAttachmentChip,
  ComposerAttachments,
  ComposerBar,
  ComposerCommandItem,
  ComposerContext,
  ComposerInput,
  ComposerMenu,
  ComposerModelItem,
  ComposerModelTrigger,
  ComposerPersonItem,
  ComposerSend,
  ComposerToolbar,
  ComposerVoice,
  ComposerVoiceButton,
  applyMention,
  useMentionMatches,
  useSlashMatches,
  type ComposerAttachment,
  type ComposerCommand,
  type ComposerModel,
  type ComposerPerson,
} from "./composer";
import { MobileComposer } from "./mobile-composer";
import "./composer.css";

const COMMANDS: ComposerCommand[] = [
  { name: "review", description: "Review the current diff", icon: SearchIcon },
  { name: "explain", description: "Explain the selection", icon: BookOpenIcon },
  { name: "branch", description: "Start a new branch", icon: GitBranchIcon },
  { name: "improve", description: "Suggest improvements", icon: SparklesIcon },
];

const PEOPLE: ComposerPerson[] = [
  { name: "Mara", role: "human" },
  { name: "Max", role: "agent" },
  { name: "Aiden", role: "agent" },
  { name: "Ana", role: "human" },
];

const MODELS: ComposerModel[] = [
  { name: "Fable 5.1", meta: "1M ctx" },
  { name: "Opus 5.5", meta: "1M ctx" },
  { name: "Haiku 4.5", meta: "200k ctx" },
];

const TRANSCRIPT = "Summarize the review threads from this week";
const MOBILE_ACTIONS = ["Summarize", "Explain code", "Write tests", "Find a bug"];

/* ---------- 本地 state：生成中、计时、附件、听写 ---------- */

/** 发送后进入「生成中」约 3 秒，可随时停止 */
function useRun() {
  const [running, setRunning] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return {
    running,
    start() {
      clearTimeout(timer.current);
      setRunning(true);
      timer.current = setTimeout(() => setRunning(false), 3000);
    },
    stop() {
      clearTimeout(timer.current);
      setRunning(false);
    },
  };
}

/** 原作 use-demo 的 useElapsed：激活时每 100ms 加一，返回十分之一秒 */
function useElapsed(active: boolean) {
  const [tenths, setTenths] = useState(0);
  useEffect(() => {
    if (!active) return undefined;
    setTenths(0);
    const id = setInterval(() => setTenths((t) => t + 1), 100);
    return () => clearInterval(id);
  }, [active]);
  return tenths;
}

function kindOf(file: File): ComposerAttachment["kind"] {
  if (file.type.startsWith("image/")) return "image";
  if (/zip|tar|gzip|rar|7z/.test(file.type) || /\.(zip|tar|gz|rar|7z)$/i.test(file.name))
    return "archive";
  return "text";
}

function sizeOf(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** 本地选文件 → 模拟上传进度（18 → 62 → 100，和原作附件演示的节奏一致）→ done */
function useAttachments(initial: ComposerAttachment[]) {
  const [items, setItems] = useState<ComposerAttachment[]>(initial);
  const input = useRef<HTMLInputElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const patch = (name: string, next: Partial<ComposerAttachment>) =>
    setItems((list) => list.map((a) => (a.name === name ? { ...a, ...next } : a)));

  const add = (files: FileList | null) => {
    if (!files) return;
    const taken = new Set(items.map((a) => a.name));
    for (const file of Array.from(files)) {
      let name = file.name;
      for (let i = 2; taken.has(name); i++) name = `${i}-${file.name}`;
      taken.add(name);
      const size = sizeOf(file.size);
      setItems((list) => [
        ...list,
        { name, meta: "uploading", state: "uploading", progress: 18, kind: kindOf(file) },
      ]);
      timers.current.push(
        setTimeout(() => patch(name, { progress: 62 }), 900),
        setTimeout(() => patch(name, { progress: 100 }), 1800),
        setTimeout(() => patch(name, { state: "done", meta: size }), 2700),
      );
    }
  };

  const picker = (
    <input
      ref={input}
      type="file"
      multiple
      hidden
      onChange={(event) => {
        add(event.target.files);
        event.target.value = "";
      }}
    />
  );

  return {
    items,
    picker,
    open: () => input.current?.click(),
    remove: (name: string) => setItems((list) => list.filter((a) => a.name !== name)),
    clear: () => setItems([]),
  };
}

/** 听写：idle → recording（计时、波形）→ 再点一次 transcribing 1.4s → 把转写填进输入框 */
function useVoice(onTranscript: (text: string) => void) {
  const [voice, setVoice] = useState<"idle" | "recording" | "transcribing">("idle");
  const elapsedTenths = useElapsed(voice === "recording");
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(settle.current), []);

  return {
    voice,
    active: voice !== "idle",
    seconds: Math.floor(elapsedTenths / 10),
    toggle() {
      if (voice === "idle") {
        setVoice("recording");
        return;
      }
      // already settling: a third click must not stack a second timer
      if (voice === "transcribing") return;
      setVoice("transcribing");
      settle.current = setTimeout(() => {
        setVoice("idle");
        onTranscript(TRANSCRIPT);
      }, 1400);
    },
  };
}

/* ---------- 变体 ---------- */

type Feature = "attach" | "context" | "mentions" | "model" | "slash" | "voice";

/**
 * 原作每个变体是一个独立演示，零件相同、开关不同。这里合成一个函数，按 features 打开对应零件，
 * 结构和原作 demos/composer.tsx（完整版）一致。
 */
function ComposerVariant({
  features,
  initialValue = "",
  initialAttachments = [],
  spacer,
}: {
  features: Feature[];
  initialValue?: string;
  initialAttachments?: ComposerAttachment[];
  spacer?: string;
}) {
  const has = (f: Feature) => features.includes(f);
  const [value, setValue] = useState(initialValue);
  const [model, setModel] = useState(MODELS[0]!.name);
  const [modelOpen, setModelOpen] = useState(false);
  const [messages, setMessages] = useState(54);
  const run = useRun();
  const files = useAttachments(initialAttachments);
  const voice = useVoice((text) => setValue((v) => (v ? `${v} ${text}` : text)));

  const slashMatches = useSlashMatches(value, has("slash") ? COMMANDS : undefined);
  const mentionMatches = useMentionMatches(value, has("mentions") ? PEOPLE : undefined);

  const send = () => {
    if (run.running) {
      run.stop();
      return;
    }
    if (!value.trim() || voice.active) return;
    setValue("");
    files.clear();
    setModelOpen(false);
    // 上下文变体：每发一条，消息占用往上涨，过 85% 变红
    setMessages((m) => Math.min(m + 40, 178));
    run.start();
  };

  const composer = (
    <Composer>
      {has("slash") && (
        <ComposerMenu open={slashMatches.length > 0}>
          {slashMatches.map((command, i) => (
            <ComposerCommandItem
              key={command.name}
              command={command}
              active={i === 0}
              onClick={() => setValue(`/${command.name} `)}
            />
          ))}
        </ComposerMenu>
      )}
      {has("mentions") && (
        <ComposerMenu open={mentionMatches.length > 0}>
          {mentionMatches.map((person, i) => (
            <ComposerPersonItem
              key={person.name}
              person={person}
              active={i === 0}
              onClick={() => setValue(applyMention(value, person.name))}
            />
          ))}
        </ComposerMenu>
      )}
      <ComposerBar>
        {files.picker}
        {files.items.length > 0 && (
          <ComposerAttachments>
            {files.items.map((attachment) => (
              <ComposerAttachmentChip
                key={attachment.name}
                attachment={attachment}
                onRemove={files.remove}
              />
            ))}
          </ComposerAttachments>
        )}
        {voice.active ? (
          <ComposerVoice
            recording={voice.voice === "recording"}
            seconds={voice.seconds}
          />
        ) : (
          <ComposerInput
            value={value}
            placeholder="Ask anything"
            onChange={(event) => setValue(event.target.value)}
            onSubmit={() => {
              const command = slashMatches[0];
              if (command) {
                setValue(`/${command.name} `);
                return;
              }
              const person = mentionMatches[0];
              if (person) {
                setValue(applyMention(value, person.name));
                return;
              }
              if (!run.running) send();
            }}
          />
        )}
        <ComposerToolbar>
          <ComposerActions>
            <ComposerAttachButton onClick={files.open} />
            {has("model") && (
              <div className="relative">
                <ComposerMenu open={modelOpen}>
                  {MODELS.map((entry) => (
                    <ComposerModelItem
                      key={entry.name}
                      entry={entry}
                      selected={entry.name === model}
                      onClick={() => {
                        setModel(entry.name);
                        setModelOpen(false);
                      }}
                    />
                  ))}
                </ComposerMenu>
                <ComposerModelTrigger
                  model={model}
                  open={modelOpen}
                  onClick={() => setModelOpen((open) => !open)}
                />
              </div>
            )}
          </ComposerActions>
          <ComposerActions>
            {has("context") && (
              <ComposerContext
                usage={{ system: 12, tools: 8, messages, total: 200 }}
              />
            )}
            {has("voice") && (
              <ComposerVoiceButton active={voice.active} onClick={voice.toggle} />
            )}
            <ComposerSend
              streaming={run.running}
              idle={value.length === 0}
              onClick={send}
            />
          </ComposerActions>
        </ComposerToolbar>
      </ComposerBar>
    </Composer>
  );

  return (
    <div className="flex w-full max-w-lg flex-col">
      {spacer && <div aria-hidden className={spacer} />}
      {composer}
    </div>
  );
}

function MobileVariant() {
  const [value, setValue] = useState("");
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const run = useRun();
  const input = useRef<HTMLInputElement>(null);

  return (
    <div className="flex w-full justify-center pt-24">
      <input ref={input} type="file" hidden />
      <MobileComposer
        value={value}
        keyboardOpen={keyboardOpen}
        running={run.running}
        actions={MOBILE_ACTIONS}
        onValueChange={setValue}
        onAction={(action) => setValue(action)}
        onAttach={() => input.current?.click()}
        onFocus={() => setKeyboardOpen(true)}
        onSend={() => {
          setValue("");
          setKeyboardOpen(false);
          run.start();
        }}
        onStop={run.stop}
      />
    </div>
  );
}

const SCREENSHOT: ComposerAttachment = {
  name: "screenshot.png",
  meta: "128 KB",
  state: "done",
  kind: "image",
};

const VARIANTS: { key: string; label: string; render: () => ReactNode }[] = [
  {
    key: "full",
    label: "完整",
    render: () => (
      <ComposerVariant
        features={["mentions", "slash", "model", "context", "voice"]}
        initialAttachments={[SCREENSHOT]}
        spacer="h-40"
      />
    ),
  },
  {
    key: "attach",
    label: "附件",
    render: () => (
      <ComposerVariant
        features={[]}
        initialAttachments={[
          SCREENSHOT,
          { name: "trace.log", meta: "38 KB", state: "done", kind: "text" },
        ]}
      />
    ),
  },
  {
    key: "slash",
    label: "/ 命令",
    render: () => <ComposerVariant features={["slash"]} initialValue="/" spacer="h-44" />,
  },
  {
    key: "mentions",
    label: "@ 提及",
    render: () => (
      <ComposerVariant features={["mentions"]} initialValue="Ask @" spacer="h-44" />
    ),
  },
  {
    key: "model",
    label: "模型",
    render: () => <ComposerVariant features={["model"]} spacer="h-40" />,
  },
  {
    key: "voice",
    label: "听写",
    render: () => <ComposerVariant features={["voice"]} />,
  },
  {
    key: "context",
    label: "上下文",
    render: () => <ComposerVariant features={["context"]} spacer="h-56" />,
  },
  { key: "mobile", label: "移动端", render: () => <MobileVariant /> },
];

export default function Demo() {
  const [active, setActive] = useState(VARIANTS[0]!.key);
  const variant = VARIANTS.find((v) => v.key === active) ?? VARIANTS[0]!;

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={active} onChange={setActive} className="justify-center" />
      {/* key 让切换时状态重置，和原作每个变体各自独立一致 */}
      <div key={variant.key} className="flex w-full justify-center">
        {variant.render()}
      </div>
    </div>
  );
}
