// 来源：https://github.com/BoardUI/boardui （components/application/agent-chat/agent-composer.tsx、composer-loader/、agent-thinking/；演示页 https://www.boardui.com/components/composer-loader ）· 许可证：MIT
// 布局照 Composer Loader 文档「In a conversation」一节：浅灰聊天面板，生成中胶囊亮起光带、上方出现 AgentThinking（infinity），回复到达后一起淡出。
// 消息和回复是本地模拟。
import { useEffect, useRef, useState } from "react";
import { AgentComposer } from "./agent-composer";
import { AgentThinking } from "./agent-thinking";
import "./boardui.css";

const GEN_MS = 3000;
type Msg = { id: number; role: "user" | "assistant"; text: string };

export default function Demo() {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const timer = useRef<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const reply = (text: string) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setMessages((m) => [...m, { id: Date.now(), role: "assistant", text }]);
    setBusy(false);
  };

  const onSubmit = () => {
    const text = value.trim();
    if (!text || busy) return;
    setMessages((m) => [...m, { id: Date.now(), role: "user", text }]);
    setValue("");
    setBusy(true);
    timer.current = window.setTimeout(() => reply("Here is a short answer from the demo model."), GEN_MS);
  };

  return (
    <div className="bui-scope flex w-full flex-col overflow-hidden rounded-3xl bg-[var(--color-background-secondary-default)]">
      <div className="flex max-h-[260px] min-h-[132px] flex-col justify-end gap-3 overflow-y-auto px-4 pt-2">
        {messages.slice(-4).map((m) =>
          m.role === "user" ? (
            <div
              key={m.id}
              className="ms-auto max-w-[80%] rounded-2xl bg-[var(--color-background-primary-default)] px-3.5 py-2 text-[14px] leading-5 text-[var(--color-text-primary)]"
            >
              {m.text}
            </div>
          ) : (
            <p key={m.id} className="max-w-[85%] text-[14px] leading-5 text-[var(--color-text-primary)]">
              {m.text}
            </p>
          ),
        )}
        {busy && <AgentThinking variant="infinity" />}
      </div>
      <div className="flex w-full flex-col gap-2.5 px-2.5 pt-4 pb-2.5">
        <AgentComposer
          value={value}
          onValueChange={setValue}
          onSubmit={onSubmit}
          onStop={() => reply("Stopped.")}
          onAttach={() => fileRef.current?.click()}
          busy={busy}
          model="openai/gpt-5-nano"
          provider="OpenAI"
          messageCount={messages.length}
        />
        <input ref={fileRef} type="file" multiple hidden />
      </div>
    </div>
  );
}
