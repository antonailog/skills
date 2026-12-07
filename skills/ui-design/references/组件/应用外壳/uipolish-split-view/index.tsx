// 来源：https://uipolish.com/docs/split-view （UI Polish，cortez/uipolish，MIT）
// 移植：SplitView、SegmentedControl、pill-flight、text.module.css 原样搬入，tokens 收窄到 .uip-sv（深色跟随 html.dark），@property / @keyframes 加 uip-sv- 前缀。
// 照原作 src/previews/split-view.tsx 还原「对话 + 文档」与「订单列表 + 竖向详情嵌套」两套工作台，支持横/竖拖拽调宽、折叠/展开副栏、双击重置、RTL 与窄屏切换条（容器 < 560px 自动切 SegmentedControl）。
import { useState } from "react";
import { PanelRightClose, PanelRightOpen } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { VariantTabs } from "@/lib/variant-tabs";
import { Checkbox } from "@/ui/checkbox";
import { SplitPane, SplitView } from "./ui/split-view/split-view";
import demo from "./demo.module.css";
import "./uip-sv-tokens.css";

const PLAN = `## Saturday supper for 12

A long table in the garden, food out by 7:30 and dessert by the fire.

### Menu

1. **To start**: burrata with roasted grapes and grilled bread
2. **Main**: lamb shoulder, slow-roasted for six hours, with salsa verde
3. **Sides**: crispy potatoes, charred broccolini with lemon
4. **For Amara**: a mushroom and leek galette, nut-free
5. **Dessert**: olive oil cake with whipped crème fraîche

### Timeline

| When | What |
|---|---|
| Friday, 8 pm | Bake the cake, salt the lamb |
| Saturday, 1 pm | Lamb into a 150°C oven |
| 6:30 pm | Potatoes in, table set |
| 7:30 pm | Everyone sits down |

> Theo can’t have shellfish: the salsa verde leaves out the anchovies this time.`;

const CHAT = [
  { id: "1", from: "user" as const, text: "Plan a supper for 12 on Saturday. Amara is allergic to nuts and Theo to shellfish." },
  {
    id: "2",
    from: "assistant" as const,
    text: "I drafted the plan in the document beside us: a slow lamb shoulder so the oven does the work, a nut-free galette for Amara, and no anchovies in the salsa verde for Theo.",
  },
  { id: "3", from: "user" as const, text: "Can dessert be something I make the day before?" },
  {
    id: "4",
    from: "assistant" as const,
    text: "Olive oil cake: it’s better on day two. I moved it to Friday night in the timeline, next to salting the lamb.",
  },
];

const ORDERS = [
  { id: "212", name: "Saturday supper", guests: 12, total: "$236.00", state: "Confirmed" },
  { id: "211", name: "Book club lunch", guests: 8, total: "$148.50", state: "Delivered" },
  { id: "209", name: "Harvest dinner", guests: 24, total: "$612.00", state: "Delivered" },
  { id: "207", name: "Wine tasting", guests: 10, total: "$94.00", state: "Refunded" },
];

const MODES = [
  { key: "chat", label: "Chat + Document" },
  { key: "nested", label: "Orders + Nested Vertical" },
] as const;

const WIDTHS = [
  { key: "wide", label: "宽屏" },
  { key: "narrow", label: "窄屏 · 切换条" },
] as const;

function ChatAndDocument({ rtl }: { rtl: boolean }) {
  const [hidden, setHidden] = useState(false);
  const [sizes, setSizes] = useState<number[] | null>(null);

  return (
    <div className={demo.frame} dir={rtl ? "rtl" : "ltr"}>
      <div className={demo.topbar}>
        <span className={demo.label}>
          {sizes
            ? `Chat ${Math.round(sizes[0])}% · Document ${Math.round(sizes[1])}%`
            : "Drag the line, double-click to reset, or Tab to it and use arrows"}
        </span>
        <button type="button" className={demo.hideBtn} onClick={() => setHidden((h) => !h)}>
          {hidden ? <PanelRightOpen className="size-3.5" /> : <PanelRightClose className="size-3.5" />}
          <span>{hidden ? "Show document" : "Hide document"}</span>
        </button>
      </div>
      <div className={demo.splitWrap}>
        <SplitView onResize={setSizes}>
          <SplitPane id="chat" label="Chat" defaultSize="42%" minSize={240}>
            <div className={demo.thread} aria-label="Supper planning">
              {CHAT.map((m) => (
                <div key={m.id} className={m.from === "user" ? demo.msgUser : demo.msgAssistant}>
                  {m.text}
                </div>
              ))}
            </div>
          </SplitPane>
          <SplitPane
            id="doc"
            label="Document"
            minSize={280}
            collapsible
            collapsed={hidden}
            onCollapsedChange={setHidden}
          >
            <article className={demo.doc} aria-label="Saturday supper plan" tabIndex={0}>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{PLAN}</ReactMarkdown>
            </article>
          </SplitPane>
        </SplitView>
      </div>
    </div>
  );
}

function OrdersAndDetail({ rtl }: { rtl: boolean }) {
  const [selected, setSelected] = useState(ORDERS[0].id);
  const [pane, setPane] = useState("orders");
  const order = ORDERS.find((o) => o.id === selected) ?? ORDERS[0];

  return (
    <div className={demo.frame} dir={rtl ? "rtl" : "ltr"}>
      <div className={demo.topbar}>
        <span className={demo.label}>
          Nested horizontal + vertical split · drag left list past half its min to collapse
        </span>
      </div>
      <div className={demo.splitWrap}>
        <SplitView narrowPane={pane} onNarrowPaneChange={setPane}>
          <SplitPane id="orders" label="Orders" defaultSize={240} minSize={180} maxSize="50%" collapsible>
            <ul className={demo.list} aria-label="Orders">
              {ORDERS.map((o) => (
                <li key={o.id}>
                  <button
                    type="button"
                    className={demo.row}
                    aria-current={o.id === selected || undefined}
                    onClick={() => {
                      setSelected(o.id);
                      setPane("detail");
                    }}
                  >
                    <span className={demo.rowTitle}>{o.name}</span>
                    <span className={demo.rowMeta}>
                      #{o.id} · {o.guests} guests
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </SplitPane>
          <SplitPane id="detail" label="Order" minSize={260}>
            <SplitView orientation="vertical">
              <SplitPane id="summary" label="Summary" defaultSize="55%" minSize={120}>
                <div className={demo.detail}>
                  <h3 className={demo.title}>{order.name}</h3>
                  <dl className={demo.facts}>
                    <div>
                      <dt>Order</dt>
                      <dd>#{order.id}</dd>
                    </div>
                    <div>
                      <dt>Guests</dt>
                      <dd>{order.guests}</dd>
                    </div>
                    <div>
                      <dt>Total</dt>
                      <dd>{order.total}</dd>
                    </div>
                    <div>
                      <dt>Status</dt>
                      <dd>{order.state}</dd>
                    </div>
                  </dl>
                </div>
              </SplitPane>
              <SplitPane id="activity" label="Activity" minSize={96} collapsible>
                <div className={demo.detail}>
                  <h3 className={demo.title}>Activity</h3>
                  <ol className={demo.log}>
                    <li>Mon 9:12 am · Order #{order.id} placed by you</li>
                    <li>Mon 9:40 am · market.example.com confirmed delivery for Friday</li>
                    <li>Tue 2:05 pm · {order.guests} guests confirmed ({order.state})</li>
                    <li>Wed 8:30 am · Invoice {order.total} sent to accounts@example.com</li>
                  </ol>
                </div>
              </SplitPane>
            </SplitView>
          </SplitPane>
        </SplitView>
      </div>
    </div>
  );
}

export default function Demo() {
  const [mode, setMode] = useState<string>("chat");
  const [widthMode, setWidthMode] = useState<string>("wide");
  const [rtl, setRtl] = useState(false);

  return (
    <div className="uip-sv flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <VariantTabs items={MODES} value={mode} onChange={setMode} />
        <VariantTabs items={WIDTHS} value={widthMode} onChange={setWidthMode} />
        <label className="flex cursor-pointer items-center gap-2 text-[13px] text-neutral-700 dark:text-neutral-300">
          <Checkbox checked={rtl} onCheckedChange={(v) => setRtl(v === true)} />
          Right to left
        </label>
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <div
          className="mx-auto h-full transition-[width] duration-200"
          style={{
            width: widthMode === "narrow" ? "440px" : "100%",
            maxWidth: "100%",
            borderInline: widthMode === "narrow" ? "1px solid var(--border)" : undefined,
          }}
        >
          {mode === "chat" ? <ChatAndDocument rtl={rtl} /> : <OrdersAndDetail rtl={rtl} />}
        </div>
      </div>
    </div>
  );
}
