// 来源：https://uipolish.com/components/command-palette （cortez/uipolish，registry command-palette.json + tokens.json），许可证 MIT
// 移植改动：ui/ 下 command-palette、fuzzy、kbd、text 照 registry 原样（CSS Modules）；tokens 收窄到 Demo 根类 .uip-cmdp（深色跟 html.dark）；
//   @property 变量和 keyframes 加 uip-cmdp 前缀；视口高度（dvh）换成 520px 框高，去掉按窗口宽度的手机布局；
//   Modal 原作建在 Base UI Dialog 上（portal 到 body、锁滚动），改成手写的框内 absolute 版本，同一套类名和进出场过渡；
//   Icon 原作是会形变的图标组件，这里只留用到的 4 个静态图标；
//   Demo 照原作预览页（Events 区块 + 搜索框样式的触发器 + 「Last command」提示，命令和「Guests」异步来源 650ms 都照原样），
//   另加「模拟 Guests 来源出错」开关，演示原作支持但预览页没展示的出错行（Couldn’t search guests. Try again，点了重试）；
//   原作「Switch to dark mode」切的是整页主题，这里只切这个 Demo 根的 data-theme；
//   ⌘K 只在焦点位于框内时生效（原作预览也是 hotkey={false}、靠触发器打开）；默认打开那一次不抢焦点；框底另显示「执行了 xxx」。
import { useEffect, useMemo, useRef, useState } from "react";
import { CommandPalette, type Command, type CommandSource } from "./ui/command-palette/command-palette";
import { fuzzyMatch } from "./ui/command-palette/fuzzy";
import { Icon } from "./ui/icons/icons";
import styles from "./demo.module.css";
import "./uip-cmdp-tokens.css";

const line = (d: string) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    style={{ strokeWidth: "var(--ui-icon-stroke)" }}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={d} />
  </svg>
);

const ICON = {
  plus: <Icon name="plus" />,
  doc: line("M4.5 2.5h4.5l2.5 2.5v8.5h-7z M9 2.5V5h2.5"),
  send: <Icon name="send" />,
  duplicate: <Icon name="duplicate" />,
  moon: line("M12.5 9.5A5 5 0 016.5 3.5a5 5 0 106 6z"),
  sun: line(
    "M8 5.5a2.5 2.5 0 110 5 2.5 2.5 0 010-5z M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1",
  ),
  percent: line("M4 12L12 4 M5 4.5a.5.5 0 100 1 .5.5 0 000-1z M11 10.5a.5.5 0 100 1 .5.5 0 000-1z"),
  person: line("M8 8a2.75 2.75 0 100-5.5A2.75 2.75 0 008 8z M3 13.5c.6-2.3 2.6-3.5 5-3.5s4.4 1.2 5 3.5"),
};

const GUESTS = [
  { id: "dana", name: "Dana Whitfield", address: "14 Alder Lane" },
  { id: "marcus", name: "Marcus Osei", address: "9 Birch Court" },
  { id: "priya", name: "Priya Raman", address: "302 Cedar Street" },
  { id: "varga", name: "Tom and Ellen Varga", address: "7 Ridge Road" },
  { id: "lucia", name: "Lucía Moreno", address: "41 Harbor View" },
  { id: "ben", name: "Ben Adeyemi", address: "118 Orchard Way" },
];

/** 页面是否深色：Demo 根上的 data-theme 优先，否则跟 html.dark */
function usePageDark() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  useEffect(() => {
    const el = document.documentElement;
    const read = () => setDark(el.classList.contains("dark"));
    const mo = new MutationObserver(read);
    mo.observe(el, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  return dark;
}

export default function Demo() {
  const [open, setOpen] = useState(true);
  const [autoFocus, setAutoFocus] = useState(false);
  const [last, setLast] = useState<string | null>(null);
  const [ran, setRan] = useState<string | null>(null);
  const pageDark = usePageDark();
  const [localTheme, setLocalTheme] = useState<"light" | "dark" | null>(null);
  const dark = localTheme ? localTheme === "dark" : pageDark;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [fail, setFail] = useState(false);
  const failRef = useRef(fail);
  failRef.current = fail;
  const mac = /Mac|iPhone|iPad/.test(navigator.platform);
  const mod = mac ? "⌘" : "Ctrl";

  const show = () => {
    setAutoFocus(true);
    setOpen(true);
  };

  const commands = useMemo<Command[]>(() => {
    const did = (label: string, result: string) => () => {
      setLast(result);
      setRan(label);
    };
    return [
      { id: "new", label: "New event", group: "Events", icon: ICON.plus, shortcut: [mod, "N"], keywords: ["create", "plan", "dinner"], onSelect: did("New event", "New event") },
      { id: "open-alder", label: "Open Saturday supper", group: "Events", icon: ICON.doc, hint: "14 Alder Lane", onSelect: did("Open Saturday supper", "Opened Saturday supper") },
      { id: "open-birch", label: "Open the harvest dinner", group: "Events", icon: ICON.doc, hint: "9 Birch Court", onSelect: did("Open the harvest dinner", "Opened the harvest dinner") },
      { id: "send", label: "Send invitations to guests", group: "Events", icon: ICON.send, shortcut: [mod, "I"], keywords: ["email", "share", "invite"], onSelect: did("Send invitations to guests", "Sent invitations for Saturday supper") },
      { id: "duplicate", label: "Duplicate event", group: "Events", icon: ICON.duplicate, shortcut: [mod, "D"], keywords: ["copy"], onSelect: did("Duplicate event", "Duplicated Saturday supper") },
      {
        id: "theme",
        label: dark ? "Switch to light mode" : "Switch to dark mode",
        group: "Settings",
        icon: dark ? ICON.sun : ICON.moon,
        keywords: ["theme", "appearance", "night"],
        onSelect: () => {
          setLocalTheme(dark ? "light" : "dark");
          did(dark ? "Switch to light mode" : "Switch to dark mode", dark ? "Switched to light mode" : "Switched to dark mode")();
        },
      },
      { id: "tax", label: "Edit tax rates", group: "Settings", icon: ICON.percent, keywords: ["vat", "sales tax"], onSelect: did("Edit tax rates", "Edit tax rates") },
    ];
  }, [dark, mod]);

  const sources = useMemo<CommandSource[]>(
    () => [
      {
        id: "clients",
        heading: "Guests",
        loadingLabel: "Searching guests…",
        search: (q, signal) =>
          new Promise((resolve, reject) => {
            const t = setTimeout(() => {
              if (failRef.current) return reject(new Error("Guests unavailable"));
              resolve(
                GUESTS.map((c) => ({ c, m: fuzzyMatch(q, `${c.name} ${c.address}`) }))
                  .filter((x) => x.m)
                  .sort((a, b) => b.m!.score - a.m!.score)
                  .slice(0, 4)
                  .map(({ c }) => ({
                    id: `client-${c.id}`,
                    label: c.name,
                    hint: c.address,
                    icon: ICON.person,
                    keywords: [c.address],
                    onSelect: () => {
                      setLast(`Opened ${c.name}`);
                      setRan(c.name);
                    },
                  })),
              );
            }, 650);
            signal.addEventListener("abort", () => {
              clearTimeout(t);
              reject(signal.reason);
            });
          }),
      },
    ],
    [],
  );

  return (
    <div
      className={`uip-cmdp ${styles.frame}`}
      data-theme={localTheme ?? undefined}
      tabIndex={-1}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
          e.preventDefault();
          if (open) setOpen(false);
          else show();
        } else if (e.key === "Escape" && open && !e.defaultPrevented) {
          // 焦点在框里但不在面板里（默认打开那次）时，Esc 也能关
          e.preventDefault();
          setOpen(false);
        }
      }}
    >
      <div className={styles.bar}>
        <span className={styles.logo} />
        Acme
      </div>
      <div className={styles.page}>
        <div className={styles.stack}>
          <section className={styles.group}>
            <h2 className={styles.heading}>Events</h2>
            <button ref={triggerRef} type="button" className={styles.trigger} onClick={show} aria-haspopup="dialog">
              <Icon name="search" />
              <span className={styles.triggerText}>Search events, guests, commands</span>
              <span className={styles.keys} aria-hidden="true">
                <kbd>{mod}</kbd>
                <kbd>K</kbd>
              </span>
            </button>
            <p className={styles.note} aria-live="polite">
              {last ? `Last command: ${last}` : "Open it from the field. Try “alder”, “sig”, “dark”, or a guest like “priya”."}
            </p>
          </section>
          <label className={styles.note} style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
            <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} />
            模拟 Guests 来源出错
          </label>
          <div style={{ display: "grid", gap: 10 }}>
            <div className={styles.placeholder} style={{ width: "60%" }} />
            <div className={styles.placeholder} style={{ width: "80%" }} />
            <div className={styles.placeholder} style={{ width: "45%" }} />
          </div>
        </div>
      </div>

      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        commands={commands}
        sources={sources}
        triggerRef={triggerRef}
        hotkey={false}
        autoFocus={autoFocus}
        placeholder="Search events, guests, commands…"
        emptyHint="Try a guest’s name, an address like “Alder”, or a command like “new”."
      />

      {ran && <div className={styles.ran}>执行了 {ran}</div>}
    </div>
  );
}
