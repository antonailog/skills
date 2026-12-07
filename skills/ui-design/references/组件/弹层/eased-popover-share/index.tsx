// 来源：https://eased.dev/components/popover（easedui/ui）| 许可证：MIT
// 移植说明：基于 Base UI Popover 与 Eased FloatingLayer 动效还原，CSS 变量与动画类名加 --eps- / .eps- 前缀隔离；通过 container + collisionBoundary 关在预览卡片内；完整保留 Share 邀请表单演示（新增成员、切换权限、Copy link 动效切换），并补充碰撞翻转演示变体。

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  EasedButton,
  Popover,
  PopoverBoundary,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverTitle,
  PopoverTrigger,
  type FloatingSide,
} from "./popover";

type Role = "Owner" | "Can edit" | "Can view";
type Person = { name: string; email: string; role: Role };

const INITIAL_PEOPLE: Person[] = [
  { name: "Mara Lindqvist", email: "mara@northwind.io", role: "Owner" },
  { name: "Devon Okafor", email: "devon@northwind.io", role: "Can edit" },
];

const VARIANTS = [
  { key: "share", label: "Share 分享表单" },
  { key: "collision", label: "四向与碰撞翻转" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function EasedPopoverShareDemo() {
  const [variant, setVariant] = useState<Variant>("share");
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [people, setPeople] = useState<Person[]>(INITIAL_PEOPLE);

  const toggleRole = (email: string) => {
    setPeople((list) =>
      list.map((p) => {
        if (p.email !== email || p.role === "Owner") return p;
        return { ...p, role: p.role === "Can edit" ? "Can view" : "Can edit" };
      }),
    );
  };

  return (
    <div className="eps-root flex w-full flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        {variant === "share" && people.length > INITIAL_PEOPLE.length && (
          <button
            type="button"
            onClick={() => setPeople(INITIAL_PEOPLE)}
            className="cursor-pointer rounded-md border border-(--eps-line) bg-(--eps-surface-raised) px-2.5 py-1 text-xs font-medium text-(--eps-text-secondary) hover:bg-(--eps-surface-hover) hover:text-(--eps-text)"
          >
            重置成员
          </button>
        )}
      </div>

      <PopoverBoundary container={container}>
        <div
          ref={setContainer}
          className="relative flex h-[390px] w-full flex-col overflow-hidden rounded-[20px] border border-(--eps-line) bg-(--eps-bg) text-(--eps-text) shadow-(--eps-shadow-resting)"
        >
          {variant === "share" ? (
            <>
              <div className="flex items-center justify-between gap-3 border-b border-(--eps-line-subtle) px-4 py-3">
                <div className="flex min-w-0 items-baseline gap-2.5">
                  <span className="truncate text-[14px] font-medium text-(--eps-text)">
                    Q3 launch plan
                  </span>
                  <span className="shrink-0 text-[12px] text-(--eps-text-muted) tabular-nums">
                    {people.length} people
                  </span>
                </div>
                <Popover>
                  <PopoverTrigger>
                    <ShareIcon />
                    Share
                  </PopoverTrigger>
                  <PopoverContent align="end" className="[--col:5.5rem]">
                    <SharePanel
                      people={people}
                      onInvite={(p) =>
                        setPeople((list) =>
                          list.some((item) => item.email === p.email)
                            ? list
                            : [...list, p],
                        )
                      }
                      onToggleRole={toggleRole}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="flex min-h-0 flex-1 flex-col gap-4 px-4 py-5">
                <div className="flex flex-col gap-2">
                  <p className="text-[16px] font-medium text-(--eps-text)">
                    Goals
                  </p>
                  <p className="text-[14px] leading-[1.45] text-pretty text-(--eps-text-secondary)">
                    Ship offline sync to every workspace, cut first-load time
                    under 1.2s and open the API to the waitlist.
                  </p>
                </div>
                <div className="flex flex-col gap-2.5">
                  {[
                    ["Offline sync GA", "Aug 14"],
                    ["Perf budget in CI", "Aug 28"],
                    ["Public API beta", "Sep 18"],
                  ].map(([label, date]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between gap-3 text-[13px]"
                    >
                      <span className="flex min-w-0 items-center gap-2 text-(--eps-text)">
                        <span
                          aria-hidden
                          className="size-1.5 shrink-0 rounded-full bg-(--eps-text-muted)"
                        />
                        <span className="truncate">{label}</span>
                      </span>
                      <span className="shrink-0 text-(--eps-text-muted) tabular-nums">
                        {date}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <CollisionDemo />
          )}
        </div>
      </PopoverBoundary>
    </div>
  );
}

function SharePanel({
  people,
  onInvite,
  onToggleRole,
}: {
  people: Person[];
  onInvite: (p: Person) => void;
  onToggleRole: (email: string) => void;
}) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const invite = (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    const address = email.trim().toLowerCase();
    const name = address
      .split("@")[0]
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    onInvite({ name, email: address, role: "Can view" });
    setEmail("");
  };

  const copy = () => {
    void navigator.clipboard
      ?.writeText("https://northwind.io/d/q3-launch")
      .catch(() => {});
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <>
      <PopoverTitle>Share “Q3 launch plan”</PopoverTitle>
      <PopoverDescription>
        People you invite can view and comment.
      </PopoverDescription>

      <form onSubmit={invite} className="mt-4 flex gap-2">
        <label htmlFor={id} className="sr-only">
          Email address
        </label>
        <input
          id={id}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@company.com"
          autoComplete="off"
          className="eps-focus-ring h-8 min-w-0 flex-1 rounded-(--eps-radius-control-sm) border border-(--eps-line) bg-(--eps-bg) px-2.5 text-[13px] text-(--eps-text) placeholder:text-(--eps-text-muted)"
        />
        <EasedButton
          type="submit"
          size="sm"
          disabled={!valid}
          className="w-(--col)"
        >
          Invite
        </EasedButton>
      </form>

      <ul
        className="mt-3 grid max-h-36 grid-cols-[auto_1fr_auto] items-center gap-x-2.5 overflow-y-auto"
        aria-label="People with access"
      >
        {people.map((p) => (
          <li key={p.email} className="col-span-3 grid h-11 grid-cols-subgrid items-center">
            <InitialAvatar name={p.name} />
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-[13px] text-(--eps-text)">
                {p.name}
              </span>
              <span className="truncate text-[12px] text-(--eps-text-muted)">
                {p.email}
              </span>
            </span>
            {p.role === "Owner" ? (
              <span className="w-(--col) truncate text-right text-[12px] text-(--eps-text-muted)">
                {p.role}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onToggleRole(p.email)}
                title="Click to switch role"
                className="w-(--col) cursor-pointer truncate rounded-md px-1.5 py-1 text-right text-[12px] text-(--eps-text-secondary) transition-colors hover:bg-(--eps-surface-hover) hover:text-(--eps-text)"
              >
                {p.role}
              </button>
            )}
          </li>
        ))}
      </ul>

      <PopoverFooter>
        <EasedButton variant="ghost" size="sm" edge="start" onClick={copy}>
          <LinkIcon />
          <span key={copied ? "copied" : "copy"} className="eps-text-swap">
            {copied ? "Copied" : "Copy link"}
          </span>
          <span className="sr-only" aria-live="polite">
            {copied ? "Link copied" : ""}
          </span>
        </EasedButton>
        <PopoverClose render={<EasedButton variant="primary" size="sm" />}>
          Done
        </PopoverClose>
      </PopoverFooter>
    </>
  );
}

function CollisionDemo() {
  const corners: {
    label: string;
    hint: string;
    side: FloatingSide;
    align: "start" | "center" | "end";
    posClass: string;
  }[] = [
    {
      label: "Top-Left (prefer top)",
      hint: "靠近顶边，自动翻转至下方展开",
      side: "top",
      align: "start",
      posClass: "top-4 left-4",
    },
    {
      label: "Top-Right (prefer right)",
      hint: "靠近右边，自动翻转至左侧展开",
      side: "right",
      align: "start",
      posClass: "top-4 right-4",
    },
    {
      label: "Center (bottom)",
      hint: "标准下方 5px 原点弹性生长",
      side: "bottom",
      align: "center",
      posClass: "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
    },
    {
      label: "Bottom-Left (prefer bottom)",
      hint: "靠近底边，自动翻转至上方展开",
      side: "bottom",
      align: "start",
      posClass: "bottom-4 left-4",
    },
    {
      label: "Bottom-Right (prefer bottom)",
      hint: "靠近右下角，向上左对齐避让",
      side: "bottom",
      align: "end",
      posClass: "bottom-4 right-4",
    },
  ];

  return (
    <div className="relative flex flex-1 items-center justify-center p-4">
      <p className="pointer-events-none max-w-xs text-center text-[12px] text-(--eps-text-muted)">
        点击卡片四周按钮观察 Base UI 边界碰撞翻转与方向贴合入场动画
      </p>
      {corners.map((c) => (
        <div key={c.label} className={`absolute ${c.posClass}`}>
          <Popover>
            <PopoverTrigger>{c.label}</PopoverTrigger>
            <PopoverContent side={c.side} align={c.align} className="w-60">
              <PopoverTitle>{c.label}</PopoverTitle>
              <PopoverDescription>{c.hint}</PopoverDescription>
              <PopoverFooter>
                <span className="text-[12px] text-(--eps-text-muted)">
                  Prefer: {c.side}
                </span>
                <PopoverClose
                  render={<EasedButton variant="secondary" size="sm" />}
                >
                  Close
                </PopoverClose>
              </PopoverFooter>
            </PopoverContent>
          </Popover>
        </div>
      ))}
    </div>
  );
}

function InitialAvatar({ name }: { name: string }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <span
      aria-hidden
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-(--eps-line-subtle) bg-(--eps-surface-hover) text-[12px] font-medium text-(--eps-text-secondary)"
    >
      {initials}
    </span>
  );
}

function ShareIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M8 10V2.5M5 5.25 8 2.25l3 3M3.5 8.5v3.75c0 .7.55 1.25 1.25 1.25h6.5c.7 0 1.25-.55 1.25-1.25V8.5" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M7 9a2.5 2.5 0 0 0 3.5 0l2-2A2.5 2.5 0 0 0 9 3.5l-.5.5M9 7a2.5 2.5 0 0 0-3.5 0l-2 2A2.5 2.5 0 0 0 7 12.5l.5-.5" />
    </svg>
  );
}
