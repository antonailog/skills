// 来源：https://bencho.dev/blocks/image-accordion | 许可证：MIT (https://github.com/cabralorenzo/bencho/blob/main/LICENSE)
// 移植修改：完整保留原作帧率无关阻尼弹簧 useSpring、高斯邻项波纹传导 fall() 与 flex-grow 固定总宽协商；CSS 类名加 bencho-image-accordion- 前缀；支持在「高清摄影宽幅（960×380）」与「原作 SVG 340×300」间切换，并暴露原作 Open / Reach / Bounce / Gap 四个物理调节参数与键盘聚焦支持。

import "./accordion.css";
import { useEffect, useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

const springOf = (tune: number) => ({
  k: 0.08 + (tune / 100) * 0.16,
  d: 0.62 + (tune / 100) * 0.2,
});

function useSpring(target: number, tune = 50, instant = false) {
  const [at, setAt] = useState(target);
  const cur = useRef(target);
  const vel = useRef(0);
  const raf = useRef(0);

  useEffect(() => {
    if (instant) {
      cur.current = target;
      vel.current = 0;
      setAt(target);
      return;
    }
    const { k, d } = springOf(tune);
    let prev = 0;
    const tick = (t: number) => {
      const dt = prev ? clamp((t - prev) / 16.67, 0, 2.5) : 1;
      prev = t;
      vel.current += (target - cur.current) * k * dt;
      vel.current *= Math.pow(d, dt);
      cur.current += vel.current * dt;
      if (
        Math.abs(target - cur.current) < 0.02 &&
        Math.abs(vel.current) < 0.02
      ) {
        cur.current = target;
        vel.current = 0;
        setAt(target);
        raf.current = 0;
        return;
      }
      setAt(cur.current);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [target, tune, instant]);

  return at;
}

const stillness = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

interface ShotItem {
  name: string;
  src: string;
}

const PHOTO_SHOTS: ShotItem[] = [
  {
    name: "alpine",
    src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1000&auto=format&fit=crop&q=80",
  },
  {
    name: "coast",
    src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&auto=format&fit=crop&q=80",
  },
  {
    name: "forest",
    src: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1000&auto=format&fit=crop&q=80",
  },
  {
    name: "desert",
    src: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=1000&auto=format&fit=crop&q=80",
  },
  {
    name: "nordic",
    src: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1000&auto=format&fit=crop&q=80",
  },
];

const ORIGINAL_SVG_SHOTS: ShotItem[] = [
  {
    name: "bird",
    src: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20800%201200%22%20width%3D%22800%22%20height%3D%221200%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%0A%3Cdefs%3E%3ClinearGradient%20id%3D%22s%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22rgb%28228%2C228%2C230%29%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22rgb%28193%2C193%2C195%29%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%0A%3Crect%20width%3D%22800%22%20height%3D%221200%22%20fill%3D%22url%28%23s%29%22%2F%3E%0A%3Ccircle%20cx%3D%22243%22%20cy%3D%22309%22%20r%3D%2272%22%20fill%3D%22rgb%28246%2C246%2C248%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C678.1%20L100%2C638.9%20L200%2C715.1%20L300%2C752.7%20L400%2C675.8%20L500%2C639.7%20L600%2C717.4%20L700%2C751.8%20L800%2C673.4%20L800%2C1200%20Z%22%20fill%3D%22rgb%28161%2C161%2C163%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C848.5%20L100%2C816.2%20L200%2C856.9%20L300%2C908.4%20L400%2C892.1%20L500%2C832.8%20L600%2C821.2%20L700%2C874.9%20L800%2C912.0%20L800%2C1200%20Z%22%20fill%3D%22rgb%28124%2C124%2C126%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C1049.7%20L100%2C1068.0%20L200%2C1050.9%20L300%2C1015.2%20L400%2C996.0%20L500%2C1012.3%20L600%2C1048.0%20L700%2C1067.9%20L800%2C1052.5%20L800%2C1200%20Z%22%20fill%3D%22rgb%2880%2C80%2C82%29%22%2F%3E%0A%3C%2Fsvg%3E",
  },
  {
    name: "cow",
    src: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20800%201200%22%20width%3D%22800%22%20height%3D%221200%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%0A%3Cdefs%3E%3ClinearGradient%20id%3D%22s%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22rgb%28237%2C237%2C239%29%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22rgb%28196%2C196%2C198%29%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%0A%3Crect%20width%3D%22800%22%20height%3D%221200%22%20fill%3D%22url%28%23s%29%22%2F%3E%0A%3Ccircle%20cx%3D%22338%22%20cy%3D%22400%22%20r%3D%2272%22%20fill%3D%22rgb%28246%2C246%2C248%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C636.0%20L100%2C678.1%20L200%2C745.7%20L300%2C742.5%20L400%2C673.1%20L500%2C636.3%20L600%2C684.6%20L700%2C749.1%20L800%2C738.0%20L800%2C1200%20Z%22%20fill%3D%22rgb%28166%2C166%2C168%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C908.0%20L100%2C863.4%20L200%2C819.5%20L300%2C830.1%20L400%2C882.2%20L500%2C912.0%20L600%2C883.0%20L700%2C830.8%20L800%2C819.2%20L800%2C1200%20Z%22%20fill%3D%22rgb%28119%2C119%2C121%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C998.3%20L100%2C1000.7%20L200%2C1025.8%20L300%2C1055.3%20L400%2C1068.0%20L500%2C1054.7%20L600%2C1025.1%20L700%2C1000.4%20L800%2C998.5%20L800%2C1200%20Z%22%20fill%3D%22rgb%2891%2C91%2C93%29%22%2F%3E%0A%3C%2Fsvg%3E",
  },
  {
    name: "house",
    src: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20800%201200%22%20width%3D%22800%22%20height%3D%221200%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%0A%3Cdefs%3E%3ClinearGradient%20id%3D%22s%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22rgb%28223%2C223%2C225%29%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22rgb%28193%2C193%2C195%29%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%0A%3Crect%20width%3D%22800%22%20height%3D%221200%22%20fill%3D%22url%28%23s%29%22%2F%3E%0A%3Ccircle%20cx%3D%22452%22%20cy%3D%22314%22%20r%3D%2272%22%20fill%3D%22rgb%28246%2C246%2C248%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C753.4%20L100%2C725.1%20L200%2C650.7%20L300%2C648.1%20L400%2C721.3%20L500%2C754.5%20L600%2C695.0%20L700%2C637.1%20L800%2C672.5%20L800%2C1200%20Z%22%20fill%3D%22rgb%28154%2C154%2C156%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C881.3%20L100%2C828.0%20L200%2C821.7%20L300%2C870.6%20L400%2C910.9%20L500%2C889.9%20L600%2C835.1%20L700%2C818.0%20L800%2C861.0%20L800%2C1200%20Z%22%20fill%3D%22rgb%28121%2C121%2C123%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C997.4%20L100%2C1007.9%20L200%2C1045.4%20L300%2C1067.9%20L400%2C1050.3%20L500%2C1012.2%20L600%2C996.3%20L700%2C1020.3%20L800%2C1057.4%20L800%2C1200%20Z%22%20fill%3D%22rgb%2891%2C91%2C93%29%22%2F%3E%0A%3C%2Fsvg%3E",
  },
  {
    name: "man",
    src: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20800%201200%22%20width%3D%22800%22%20height%3D%221200%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%0A%3Cdefs%3E%3ClinearGradient%20id%3D%22s%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22rgb%28223%2C223%2C225%29%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22rgb%28181%2C181%2C183%29%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%0A%3Crect%20width%3D%22800%22%20height%3D%221200%22%20fill%3D%22url%28%23s%29%22%2F%3E%0A%3Ccircle%20cx%3D%22219%22%20cy%3D%22318%22%20r%3D%2272%22%20fill%3D%22rgb%28246%2C246%2C248%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C734.1%20L100%2C664.9%20L200%2C637.3%20L300%2C688.3%20L400%2C749.6%20L500%2C739.2%20L600%2C671.1%20L700%2C636.2%20L800%2C681.4%20L800%2C1200%20Z%22%20fill%3D%22rgb%28158%2C158%2C160%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C861.3%20L100%2C816.1%20L200%2C856.9%20L300%2C910.5%20L400%2C880.7%20L500%2C821.0%20L600%2C838.4%20L700%2C901.7%20L800%2C897.4%20L800%2C1200%20Z%22%20fill%3D%22rgb%28123%2C123%2C125%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C1065.8%20L100%2C1064.9%20L200%2C1045.3%20L300%2C1018.2%20L400%2C998.9%20L500%2C998.4%20L600%2C1016.9%20L700%2C1044.0%20L800%2C1064.3%20L800%2C1200%20Z%22%20fill%3D%22rgb%2882%2C82%2C84%29%22%2F%3E%0A%3C%2Fsvg%3E",
  },
  {
    name: "queue",
    src: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20800%201200%22%20width%3D%22800%22%20height%3D%221200%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%0A%3Cdefs%3E%3ClinearGradient%20id%3D%22s%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22rgb%28223%2C223%2C225%29%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22rgb%28174%2C174%2C176%29%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%0A%3Crect%20width%3D%22800%22%20height%3D%221200%22%20fill%3D%22url%28%23s%29%22%2F%3E%0A%3Ccircle%20cx%3D%22301%22%20cy%3D%22405%22%20r%3D%2272%22%20fill%3D%22rgb%28246%2C246%2C248%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C735.3%20L100%2C651.0%20L200%2C655.9%20L300%2C740.3%20L400%2C736.9%20L500%2C652.5%20L600%2C654.3%20L700%2C738.8%20L800%2C738.5%20L800%2C1200%20Z%22%20fill%3D%22rgb%28158%2C158%2C160%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C903.3%20L100%2C846.3%20L200%2C816.5%20L300%2C859.7%20L400%2C909.5%20L500%2C889.4%20L600%2C830.3%20L700%2C823.0%20L800%2C878.7%20L800%2C1200%20Z%22%20fill%3D%22rgb%28119%2C119%2C121%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C1062.6%20L100%2C1037.2%20L200%2C1008.1%20L300%2C996.0%20L400%2C1009.5%20L500%2C1038.9%20L600%2C1063.5%20L700%2C1065.7%20L800%2C1043.9%20L800%2C1200%20Z%22%20fill%3D%22rgb%2884%2C84%2C86%29%22%2F%3E%0A%3C%2Fsvg%3E",
  },
];

const RMAX = 12;
const lift = (open: number) => 0.4 + (clamp(open, 0, 100) / 100) * 2.8;
const fall = (d: number, reach: number) => {
  const s = 0.35 + (clamp(reach, 0, 100) / 100) * 0.9;
  return Math.exp(-((d / s) ** 2));
};

export function Accordion({
  open = 50,
  reach = 35,
  bounce = 10,
  gap = 8,
  width = 960,
  height = 360,
  pics = PHOTO_SHOTS,
}: {
  open?: number;
  reach?: number;
  bounce?: number;
  gap?: number;
  width?: number;
  height?: number;
  pics?: ShotItem[];
} = {}) {
  const [at, setAt] = useState<number | null>(null);
  const still = stillness();

  const want = (i: number) =>
    at === null ? 0 : fall(Math.abs(i - at), reach) * 100;
  const a0 = useSpring(want(0), bounce, still);
  const a1 = useSpring(want(1), bounce, still);
  const a2 = useSpring(want(2), bounce, still);
  const a3 = useSpring(want(3), bounce, still);
  const a4 = useSpring(want(4), bounce, still);
  const swell = [a0, a1, a2, a3, a4];

  const g = clamp(gap, 0, 20);
  const k = lift(open);

  return (
    <div
      className="bencho-image-accordion-acc"
      style={{
        width: `min(100%, ${width}px)`,
        height,
        gap: g,
        borderRadius: Math.min(RMAX, g),
      }}
      onPointerOut={(e) => {
        const to = e.relatedTarget as Node | null;
        if (!to || !e.currentTarget.contains(to)) setAt(null);
      }}
      onPointerCancel={() => setAt(null)}
    >
      {pics.slice(0, 5).map((pic, i) => {
        const u = swell[i] / 100;
        return (
          <div
            key={pic.name}
            tabIndex={0}
            className="bencho-image-accordion-cell"
            data-open={at === i || undefined}
            style={{
              flexGrow: 1 + k * u,
              borderRadius: Math.min(RMAX, g),
            }}
            onPointerEnter={() => {
              if (at === i) return;
              setAt(i);
            }}
            onFocus={() => setAt(i)}
            onBlur={(e) => {
              const to = e.relatedTarget as Node | null;
              if (!to || !e.currentTarget.parentElement?.contains(to)) {
                setAt(null);
              }
            }}
            onClick={() => setAt((cur) => (cur === i ? null : i))}
          >
            <img src={pic.src} alt={pic.name} draggable={false} />
          </div>
        );
      })}
    </div>
  );
}

const MODES = [
  { key: "wide", label: "摄影宽幅" },
  { key: "compact", label: "原作 340px 占位图" },
] as const;

type ModeKey = (typeof MODES)[number]["key"];

export default function BenchoImageAccordionDemo() {
  const [mode, setMode] = useState<ModeKey>("wide");
  const [open, setOpen] = useState(50);
  const [reach, setReach] = useState(35);
  const [bounce, setBounce] = useState(10);
  const [gap, setGap] = useState(8);

  return (
    <div className="bencho-image-accordion-root relative flex h-[560px] w-full flex-col justify-between overflow-hidden rounded-xl border bg-background px-6 py-4">
      <div className="flex items-center justify-between gap-4">
        <VariantTabs items={MODES} value={mode} onChange={setMode} />
        <span className="text-xs text-muted-foreground">
          悬停或 Tab 聚焦展开，邻项按高斯波纹微张
        </span>
      </div>

      <div className="flex flex-1 items-center justify-center">
        <Accordion
          open={open}
          reach={reach}
          bounce={bounce}
          gap={gap}
          width={mode === "wide" ? 1040 : 340}
          height={mode === "wide" ? 380 : 300}
          pics={mode === "wide" ? PHOTO_SHOTS : ORIGINAL_SVG_SHOTS}
        />
      </div>

      <div className="mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-lg border bg-muted/40 px-4 py-2 text-xs">
        <label className="flex items-center gap-2">
          <span className="text-muted-foreground">Open</span>
          <input
            type="range"
            min={0}
            max={100}
            value={open}
            onChange={(e) => setOpen(Number(e.target.value))}
            className="w-24 accent-foreground"
          />
          <span className="w-6 text-right font-mono tabular-nums">{open}</span>
        </label>
        <label className="flex items-center gap-2">
          <span className="text-muted-foreground">Reach</span>
          <input
            type="range"
            min={0}
            max={100}
            value={reach}
            onChange={(e) => setReach(Number(e.target.value))}
            className="w-24 accent-foreground"
          />
          <span className="w-6 text-right font-mono tabular-nums">{reach}</span>
        </label>
        <label className="flex items-center gap-2">
          <span className="text-muted-foreground">Bounce</span>
          <input
            type="range"
            min={0}
            max={100}
            value={bounce}
            onChange={(e) => setBounce(Number(e.target.value))}
            className="w-24 accent-foreground"
          />
          <span className="w-6 text-right font-mono tabular-nums">
            {bounce}
          </span>
        </label>
        <label className="flex items-center gap-2">
          <span className="text-muted-foreground">Gap</span>
          <input
            type="range"
            min={0}
            max={20}
            value={gap}
            onChange={(e) => setGap(Number(e.target.value))}
            className="w-20 accent-foreground"
          />
          <span className="w-6 text-right font-mono tabular-nums">{gap}</span>
        </label>
      </div>
    </div>
  );
}
