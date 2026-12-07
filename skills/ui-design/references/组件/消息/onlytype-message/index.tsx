// 来源：https://thedirectors.agency/ui/docs/message/ （0nlyType，luv-jeri/0nlyType） · 许可证：MIT（仓库 LICENCE；字体 Archivo / Bodoni Moda 为 SIL OFL 1.1）
// 移植：ui/ 下 message、avatar、spinner、roll、refs 照 registry 原样搬；基础包 registry:base（约 250KB）只取消息用到的部分（onlytype.css）和默认字体对 Parma（fonts.css）。
// 类名、keyframes 的 ot- 前缀换成 onlytype-message-，字体族名也加前缀；tokens 和排版从 :root / body 收窄到 Demo 根 .onlytype-message，深色（原作 nocturne）跟 html.dark。
// Demo 照原作文档示例 examples/message.tsx：对方正体、自己斜体；默认 / 剧本 / 引号三种排法用 VariantTabs 切，每种排法下都能点「Ask Ada」看输入中的三个句点和新消息写入
// （原作的「Ask Ada」只在默认排法里，剧本、引号两段是静态的；这里给另两种排法也接上，好看到引号落下的 spiccato）。Button 只取 quiet 变体的样式，手写成按钮。
import * as React from "react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  Message,
  MessageAvatar,
  MessageBody,
  MessageBubble,
  MessageFooter,
  MessageHeader,
  MessageReaction,
  MessageReactions,
  MessageStatus,
  MessageTyping,
} from "./ui/message";
import "./fonts.css";
import "./onlytype.css";

type Variant = "default" | "script" | "quote";

/** 0nlyType Button 的 quiet 变体：字下一根细线，指上去细线退场、粗线从起点画出 */
function QuietButton({ className, children, ...props }: React.ComponentProps<"button">) {
  return (
    <button type="button" data-variant="quiet" className={cn("onlytype-message-btn", className)} {...props}>
      <span className="onlytype-message-btn-label" data-text={typeof children === "string" ? children : undefined}>
        <span>{children}</span>
      </span>
    </button>
  );
}

/** Ask, and Ada writes back: the periods show only while she's writing, then her words write in. */
function Reply({ variant = "default" }: { variant?: Variant }) {
  const [said, setSaid] = React.useState<"asked" | "writing" | "sent">("asked");
  const timer = React.useRef<number>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const ask = () => {
    setSaid("writing");
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSaid("sent"), 2600);
  };
  const v = variant === "default" ? undefined : variant;
  return (
    <>
      {said === "sent" ? (
        <Message arriving variant={v}>
          <MessageAvatar alt="Ada Lindqvist" />
          <MessageHeader name={variant === "default" ? "Ada Lindqvist" : "Ada"} time="09:46" dateTime="2026-09-30T09:46" />
          <MessageBody>
            <MessageBubble>Here it is, at stamp size.</MessageBubble>
          </MessageBody>
        </Message>
      ) : null}
      {variant === "script" ? (
        <Message variant="script">
          <MessageHeader name="Ada" time="09:46" />
          <MessageBody>
            <MessageTyping writing={said === "writing"} label="Ada is writing" />
          </MessageBody>
        </Message>
      ) : variant === "quote" ? (
        <MessageTyping writing={said === "writing"} label="Ada is writing" />
      ) : (
        <Message>
          <MessageAvatar alt="Ada Lindqvist" />
          <MessageBody>
            <MessageTyping writing={said === "writing"} label="Ada is writing" />
          </MessageBody>
        </Message>
      )}
      <QuietButton className="justify-self-start" disabled={said === "writing"} onClick={ask}>
        {said === "sent" ? "Ask again" : "Ask Ada"}
      </QuietButton>
    </>
  );
}

function DefaultThread() {
  return (
    <div className="grid gap-(--ot-space-6)">
      <Message>
        <MessageAvatar alt="Ada Lindqvist" />
        <MessageHeader name="Ada Lindqvist" time="09:40" dateTime="2026-09-30T09:40" />
        <MessageBody>
          <MessageBubble>The Halden marks are ready for review. I kept the arc from the first round.</MessageBubble>
        </MessageBody>
        <MessageFooter>
          <MessageReactions>
            <MessageReaction defaultPressed defaultCount={2}>
              Agreed
            </MessageReaction>
            <MessageReaction defaultCount={1}>Lovely</MessageReaction>
          </MessageReactions>
        </MessageFooter>
      </Message>
      <Message from="you">
        <MessageAvatar alt="You" />
        <MessageHeader name="You" time="09:44" dateTime="2026-09-30T09:44" />
        <MessageBody>
          <MessageBubble align="end">Looking now. Can we see it at stamp size too?</MessageBubble>
        </MessageBody>
        <MessageFooter>
          <MessageStatus read />
        </MessageFooter>
      </Message>
      <Reply />
    </div>
  );
}

function ScriptThread() {
  return (
    <div className="grid gap-(--ot-space-4)">
      <Message variant="script">
        <MessageHeader name="Ada" time="09:46" dateTime="2026-09-30T09:46" />
        <MessageBody>
          <MessageBubble>At stamp size the anchor fills in. The flag holds.</MessageBubble>
        </MessageBody>
      </Message>
      <Message variant="script" from="you">
        <MessageHeader name="You" time="09:47" dateTime="2026-09-30T09:47" />
        <MessageBody>
          <MessageBubble align="end">Then let the anchor go.</MessageBubble>
        </MessageBody>
      </Message>
      <Reply variant="script" />
    </div>
  );
}

function QuoteThread() {
  return (
    <div className="grid gap-(--ot-space-6)">
      <Message variant="quote">
        <MessageHeader name="Ada Lindqvist" time="10:02" dateTime="2026-09-30T10:02" />
        <MessageBody>
          <MessageBubble>A harbour is where the arc comes to rest.</MessageBubble>
        </MessageBody>
      </Message>
      <Message variant="quote" from="you">
        <MessageHeader name="You" time="10:05" dateTime="2026-09-30T10:05" />
        <MessageBody>
          <MessageBubble align="end">Put that on the cover.</MessageBubble>
        </MessageBody>
      </Message>
      <Reply variant="quote" />
    </div>
  );
}

const VARIANTS = [
  { key: "default", label: "默认" },
  { key: "script", label: "剧本" },
  { key: "quote", label: "引号" },
] as const;

export default function Demo() {
  const [v, setV] = React.useState<Variant>("default");
  return (
    <div className="flex w-full flex-col gap-4">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      <div className="onlytype-message w-full p-(--ot-space-6)">
        {v === "default" ? <DefaultThread key="d" /> : v === "script" ? <ScriptThread key="s" /> : <QuoteThread key="q" />}
      </div>
    </div>
  );
}
