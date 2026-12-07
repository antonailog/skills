// 来源：https://uselayouts.com/docs/components/animated-collection （registry animated-collection.json），许可证 MIT（iurvish/uselayouts）
// 移植：完整保留 List / Cards / Pack 三视图共享 layout 变形、snappySpring 物理参数、Hugeicons 切换栏滑块与 Pack 叠卡姿态；
// 为 LayoutGroup 与 active tab layoutId 增加实例隔离前缀，包入 560px 迷你应用框，并将两张示例图改为离线内联 SVG。
import { useId, useState } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  type Transition,
} from "motion/react";
import {
  GridViewIcon,
  Layers01Icon,
  Playlist01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "@/lib/utils";

function artUri(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

const HORIZON_ART = artUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
    <defs>
      <linearGradient id="hsky" x1="0" y1="0" x2="0.2" y2="1">
        <stop offset="0%" stop-color="#0f2027"/>
        <stop offset="48%" stop-color="#2c5364"/>
        <stop offset="100%" stop-color="#f2c99e"/>
      </linearGradient>
    </defs>
    <rect width="400" height="400" fill="url(#hsky)"/>
    <circle cx="205" cy="182" r="44" fill="#fff7ed" fill-opacity="0.88"/>
    <path d="M0 245 L95 165 L185 232 L292 148 L400 225 L400 400 L0 400 Z" fill="#1b3a4b"/>
    <path d="M0 298 L120 225 L235 285 L340 238 L400 278 L400 400 L0 400 Z" fill="#102533"/>
    <rect x="0" y="310" width="400" height="90" fill="#0b1924" fill-opacity="0.72"/>
    <ellipse cx="205" cy="340" rx="88" ry="12" fill="#fed7aa" fill-opacity="0.34"/>
  </svg>
`);

const ABSTRACT_ART = artUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
    <defs>
      <linearGradient id="abg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1e1b4b"/>
        <stop offset="50%" stop-color="#6d28d9"/>
        <stop offset="100%" stop-color="#ec4899"/>
      </linearGradient>
      <radialGradient id="aglow" cx="35%" cy="35%" r="55%">
        <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.85"/>
        <stop offset="65%" stop-color="#a855f7" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="400" height="400" fill="url(#abg)"/>
    <rect width="400" height="400" fill="url(#aglow)"/>
    <path d="M-20 280 C 90 130, 260 340, 420 150 L 420 420 L -20 420 Z" fill="#f472b6" fill-opacity="0.62"/>
    <circle cx="272" cy="138" r="76" fill="#fde047" fill-opacity="0.78"/>
    <circle cx="142" cy="242" r="58" fill="#22d3ee" fill-opacity="0.66"/>
  </svg>
`);

interface CollectionItem {
  id: string;
  title: string;
  subtitle: string;
  idNumber: string;
  image: string;
}

const ITEMS: CollectionItem[] = [
  {
    id: "1",
    title: "Cinematic Horizons",
    subtitle: "Photography",
    idNumber: "209",
    image: HORIZON_ART,
  },
  {
    id: "2",
    title: "Abstract Dreams",
    subtitle: "Digital Art",
    idNumber: "808",
    image: ABSTRACT_ART,
  },
];

type ViewMode = "list" | "card" | "pack";

const snappySpring: Transition = {
  type: "spring",
  stiffness: 350,
  damping: 30,
  mass: 1,
};

const fadeMeta: Transition = {
  duration: 0.16,
  ease: [0.16, 1, 0.3, 1],
};

const PACK_POSE = [
  { rotate: -11, x: -22, y: 6 },
  { rotate: 9, x: 24, y: -8 },
] as const;

export default function Demo() {
  const [view, setView] = useState<ViewMode>("list");
  const uid = useId();

  return (
    <div className="relative flex h-[560px] w-full items-center justify-center overflow-hidden rounded-xl border bg-background">
      <div className="mx-auto w-full max-w-xl p-6 font-sans antialiased [-webkit-font-smoothing:antialiased] selection:bg-foreground/10">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-3.5">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-xl font-medium tracking-tight text-balance text-foreground">
                My Collection
              </h2>
              <span className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
                {ITEMS.length} items
              </span>
            </div>

            <LayoutGroup id={`uselayouts-ac-tabs-${uid}`}>
              <div
                role="tablist"
                aria-label="Collection layout"
                className="flex w-fit rounded-full bg-muted/70 p-1 shadow-[0_0_0_1px_rgba(0,0,0,0.06)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08)]"
              >
                <Tab
                  scope={uid}
                  active={view === "list"}
                  onClick={() => setView("list")}
                  icon={Playlist01Icon}
                  label="List"
                />
                <Tab
                  scope={uid}
                  active={view === "card"}
                  onClick={() => setView("card")}
                  icon={GridViewIcon}
                  label="Cards"
                />
                <Tab
                  scope={uid}
                  active={view === "pack"}
                  onClick={() => setView("pack")}
                  icon={Layers01Icon}
                  label="Pack"
                />
              </div>
            </LayoutGroup>
          </div>

          <div className="h-px w-full bg-border" />

          <div className="relative min-h-[340px]">
            <LayoutGroup id={`uselayouts-ac-items-${uid}`}>
              <motion.div
                layout
                initial={false}
                transition={snappySpring}
                className={cn(
                  "relative w-full",
                  view === "list" && "flex flex-col gap-3",
                  view === "card" && "grid grid-cols-2 gap-4",
                  view === "pack" &&
                    "absolute inset-x-0 top-0 bottom-16 flex items-center justify-center",
                )}
              >
                {ITEMS.map((item, index) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={false}
                    transition={snappySpring}
                    className={cn(
                      "relative z-10 flex items-center",
                      view === "list" && "w-full gap-4",
                      view === "card" && "w-full flex-col items-start gap-3",
                      view === "pack" &&
                        "absolute size-52 items-center justify-center",
                    )}
                    style={{
                      zIndex: view === "pack" ? ITEMS.length - index : 1,
                    }}
                    animate={
                      view === "pack"
                        ? (PACK_POSE[index] ?? { rotate: 0, x: 0, y: 0 })
                        : { rotate: 0, x: 0, y: 0 }
                    }
                  >
                    <motion.div
                      layout
                      initial={false}
                      transition={snappySpring}
                      className={cn(
                        "relative shrink-0 overflow-hidden bg-muted outline outline-1 outline-black/10 dark:outline-white/10",
                        view === "list" && "size-16 rounded-2xl",
                        view === "card" &&
                          "aspect-square w-full rounded-[1.5rem] shadow-[0_1px_1px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08)]",
                        view === "pack" &&
                          "size-full rounded-[1.75rem] shadow-[0_1px_2px_rgba(0,0,0,0.08),0_18px_40px_rgba(0,0,0,0.18)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_18px_40px_rgba(0,0,0,0.45)]",
                      )}
                    >
                      <motion.img
                        layout
                        initial={false}
                        transition={snappySpring}
                        src={item.image}
                        alt={item.title}
                        width={400}
                        height={400}
                        className={cn(
                          "pointer-events-none m-0! block size-full object-cover p-0! select-none",
                          view === "list" && "rounded-2xl",
                          view === "card" && "rounded-[1.5rem]",
                          view === "pack" && "rounded-[1.75rem]",
                        )}
                      />
                    </motion.div>

                    <AnimatePresence mode="popLayout" initial={false}>
                      {view !== "pack" && (
                        <motion.div
                          key={`${item.id}-info`}
                          layout
                          initial={{ opacity: 0, filter: "blur(4px)" }}
                          animate={{ opacity: 1, filter: "blur(0px)" }}
                          exit={{ opacity: 0, filter: "blur(4px)" }}
                          transition={fadeMeta}
                          className={cn(
                            "min-w-0 flex-1",
                            view === "card" && "w-full px-0.5",
                          )}
                        >
                          <div className="flex min-w-0 flex-col gap-0.5">
                            <h3 className="truncate text-[15px] leading-tight font-medium tracking-tight text-foreground">
                              {item.title}
                            </h3>
                            <p className="m-0 truncate text-xs text-muted-foreground">
                              {item.subtitle}
                              <span className="tabular-nums">
                                {" "}
                                · {item.idNumber}
                              </span>
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </motion.div>
            </LayoutGroup>

            <AnimatePresence initial={false}>
              {view === "pack" && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={fadeMeta}
                  className="absolute inset-x-0 bottom-4 flex flex-col items-center gap-1 text-center"
                >
                  <p className="m-0 max-w-[28ch] text-sm font-medium tracking-tight text-balance text-foreground">
                    {ITEMS.map((item) => item.title).join(" · ")}
                  </p>
                  <p className="m-0 text-xs text-muted-foreground tabular-nums">
                    {ITEMS.length} pieces
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

function Tab({
  scope,
  active,
  onClick,
  icon,
  label,
}: {
  scope: string;
  active: boolean;
  onClick: () => void;
  icon: typeof Playlist01Icon;
  label: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "relative flex h-10 min-w-[5.75rem] cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-[color,background-color,box-shadow,transform] duration-150 ease-out outline-none",
        "focus-visible:ring-2 focus-visible:ring-foreground/25 active:scale-[0.96]",
        active
          ? "text-primary-foreground"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {active && (
        <motion.div
          layoutId={`uselayouts-ac-active-tab-${scope}`}
          className="pointer-events-none absolute inset-0 rounded-full bg-primary shadow-[0_1px_2px_rgba(0,0,0,0.12)]"
          transition={snappySpring}
        />
      )}
      <span className="relative z-10 flex items-center gap-2">
        <HugeiconsIcon icon={icon} size={15} strokeWidth={2} />
        {label}
      </span>
    </button>
  );
}
