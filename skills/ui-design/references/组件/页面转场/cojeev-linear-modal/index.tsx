// 来源：https://cojeev.com/ui/docs/linear-modal/ （registry linear-modal.json），许可证 MIT（luv-jeri/cojeev-ui）
// 移植：保留 6 处共享 layoutId（surface / image / title）与 Card / Centered / Compact / Gallery 四种形态；
// 去掉未单独安装的 @radix-ui/react-dialog 与 Cojeev 私有 choreography context，改为框内 portal + absolute 遮罩与面板，不锁 body 滚动也不抢全局 Esc；
// CSS 全部加 .cojeev-lm- 前缀并映射至主题变量；配图改为离线内联 SVG 视觉稿。
import { useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { LinearModal } from "./linear-modal";

function svgDataUri(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

const ART_STUDIES = [
  {
    id: "surface",
    eyebrow: "Edition 01 · Motion Study",
    title: "Shared Surface Projection",
    description:
      "A single card surface, hero frame, and headline travel together into a readable study without abrupt modal cuts.",
    src: svgDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480">
        <defs>
          <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#141824"/>
            <stop offset="55%" stop-color="#1f2942"/>
            <stop offset="100%" stop-color="#312e59"/>
          </linearGradient>
          <radialGradient id="glow1" cx="72%" cy="32%" r="52%">
            <stop offset="0%" stop-color="#f472b6" stop-opacity="0.72"/>
            <stop offset="55%" stop-color="#818cf8" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="#141824" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="800" height="480" fill="url(#bg1)"/>
        <rect width="800" height="480" fill="url(#glow1)"/>
        <g stroke="#ffffff" stroke-opacity="0.12" fill="none">
          <rect x="92" y="76" width="276" height="328" rx="28"/>
          <rect x="330" y="54" width="378" height="372" rx="34" fill="#ffffff" fill-opacity="0.06"/>
          <line x1="230" y1="240" x2="518" y2="240" stroke-dasharray="6 6" stroke-opacity="0.35"/>
        </g>
        <circle cx="230" cy="240" r="34" fill="#f472b6" fill-opacity="0.88"/>
        <circle cx="518" cy="240" r="68" fill="#818cf8" fill-opacity="0.45" stroke="#e0e7ff" stroke-opacity="0.6" stroke-width="2"/>
        <rect x="438" y="340" width="160" height="12" rx="6" fill="#ffffff" fill-opacity="0.5"/>
        <rect x="462" y="364" width="112" height="8" rx="4" fill="#ffffff" fill-opacity="0.28"/>
      </svg>
    `),
    alt: "Abstract geometric study of shared surface projection",
    paragraphs: [
      "Linear made card-to-detail transitions feel physical by refusing to fade out the origin card and fade in an unrelated dialog. Instead, the container bounds, border radius, cover frame, and title continuously interpolate along one shared spring.",
      "Because all three parts belong to the same LayoutGroup, closing the study reverses the trajectory back into the exact card slot—preserving spatial memory even inside a multi-card gallery.",
    ],
  },
  {
    id: "rhythm",
    eyebrow: "Edition 02 · Spatial Continuity",
    title: "Choreographed Reading Depth",
    description:
      "Supporting copy delays 100ms behind the morphing container so typography settles calmly instead of stretching mid-flight.",
    src: svgDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480">
        <defs>
          <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0f1c1e"/>
            <stop offset="50%" stop-color="#13343b"/>
            <stop offset="100%" stop-color="#1e4d54"/>
          </linearGradient>
          <radialGradient id="glow2" cx="28%" cy="68%" r="55%">
            <stop offset="0%" stop-color="#34d399" stop-opacity="0.55"/>
            <stop offset="60%" stop-color="#22d3ee" stop-opacity="0.2"/>
            <stop offset="100%" stop-color="#0f1c1e" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="800" height="480" fill="url(#bg2)"/>
        <rect width="800" height="480" fill="url(#glow2)"/>
        <path d="M0 350 Q 200 260 400 320 T 800 270 L 800 480 L 0 480 Z" fill="#34d399" fill-opacity="0.18"/>
        <path d="M0 390 Q 220 310 440 365 T 800 320 L 800 480 L 0 480 Z" fill="#22d3ee" fill-opacity="0.16"/>
        <rect x="180" y="96" width="440" height="236" rx="24" fill="#ffffff" fill-opacity="0.08" stroke="#a7f3d0" stroke-opacity="0.35"/>
        <rect x="220" y="140" width="180" height="16" rx="8" fill="#ecfdf5" fill-opacity="0.8"/>
        <rect x="220" y="176" width="340" height="10" rx="5" fill="#ecfdf5" fill-opacity="0.35"/>
        <rect x="220" y="198" width="290" height="10" rx="5" fill="#ecfdf5" fill-opacity="0.25"/>
        <rect x="220" y="246" width="110" height="36" rx="18" fill="#34d399" fill-opacity="0.85"/>
      </svg>
    `),
    alt: "Layered teal spatial depth study",
    paragraphs: [
      "Only the structural anchors—card shell, cover media, and title—carry a layoutId. Body paragraphs enter on a short vertical settle once the frame nears its resting width.",
      "This avoids awkward line-reflow jitter while keeping the eye anchored to the title throughout the entire opening gesture.",
    ],
  },
  {
    id: "quiet",
    eyebrow: "Edition 03 · Accessibility",
    title: "Quiet Mode & Instant Semantics",
    description:
      "Toggle Quiet mode in the top bar to disable projection springs while preserving focusable controls and full detail layout.",
    src: svgDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480">
        <defs>
          <linearGradient id="bg3" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#27171d"/>
            <stop offset="55%" stop-color="#47232c"/>
            <stop offset="100%" stop-color="#6b3235"/>
          </linearGradient>
          <radialGradient id="glow3" cx="65%" cy="35%" r="52%">
            <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.6"/>
            <stop offset="55%" stop-color="#fb7185" stop-opacity="0.25"/>
            <stop offset="100%" stop-color="#27171d" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="800" height="480" fill="url(#bg3)"/>
        <rect width="800" height="480" fill="url(#glow3)"/>
        <circle cx="400" cy="240" r="142" fill="none" stroke="#fde68a" stroke-opacity="0.35" stroke-width="2"/>
        <circle cx="400" cy="240" r="98" fill="#ffffff" fill-opacity="0.08" stroke="#fecdd3" stroke-opacity="0.5" stroke-width="2"/>
        <circle cx="400" cy="240" r="46" fill="#fbbf24" fill-opacity="0.85"/>
        <line x1="160" y1="240" x2="640" y2="240" stroke="#ffffff" stroke-opacity="0.18"/>
        <line x1="400" y1="68" x2="400" y2="412" stroke="#ffffff" stroke-opacity="0.18"/>
      </svg>
    `),
    alt: "Warm amber concentric rings representing quiet motion choreography",
    paragraphs: [
      "Reduced-motion preferences shouldn't strip away clarity. When Quiet mode is enabled, Cojeev's LinearModal drops layoutId projection and sets transition durations to zero.",
      "The detail sheet still opens with identical spacing, readable scroll area, scrim dismissal, and Escape-key close semantics inside the frame.",
    ],
  },
];

const VARIANTS = [
  { key: "card", label: "Card 卡片" },
  { key: "centered", label: "Centered 居中" },
  { key: "compact", label: "Compact 横卡" },
  { key: "gallery", label: "Gallery 画廊" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

export default function Demo() {
  const [variant, setVariant] = useState<VariantKey>("card");
  const [quiet, setQuiet] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [galleryFocus, setGalleryFocus] = useState(0);
  const [frameEl, setFrameEl] = useState<HTMLDivElement | null>(null);

  const handleVariantChange = (next: VariantKey) => {
    setActiveId(null);
    setVariant(next);
  };

  const featured = ART_STUDIES[0];

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={handleVariantChange}
        />
        <button
          type="button"
          onClick={() => setQuiet((q) => !q)}
          aria-pressed={quiet}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
            quiet
              ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
              : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300",
          )}
        >
          <Sparkles className="size-3.5" />
          {quiet ? "静默模式：开（无弹簧）" : "静默模式：关"}
        </button>
      </div>

      <div
        ref={setFrameEl}
        onKeyDown={(e) => {
          if (e.key === "Escape" && activeId) {
            e.stopPropagation();
            setActiveId(null);
          }
        }}
        className="cojeev-lm-root relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background"
      >
        {/* Mini app top bar */}
        <div className="flex shrink-0 items-center justify-between border-b border-border/70 px-5 py-3">
          <div className="flex items-center gap-2.5">
            <span className="size-2.5 rounded-full bg-pink-400" />
            <span className="text-xs font-semibold tracking-wide text-foreground uppercase">
              000h Editorial · Studies
            </span>
          </div>
          <span className="text-xs text-muted-foreground">
            点击任意卡片展开共享布局详情，点遮罩或关闭钮原路弹回
          </span>
        </div>

        {/* Stage content */}
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto p-6">
          {variant !== "gallery" ? (
            <LinearModal
              key={`${variant}-${featured.id}`}
              variant={variant}
              quiet={quiet}
              portalContainer={frameEl}
              open={activeId === featured.id}
              onOpenChange={(o) => setActiveId(o ? featured.id : null)}
              eyebrow={featured.eyebrow}
              title={featured.title}
              description={featured.description}
              src={featured.src}
              alt={featured.alt}
            >
              {featured.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </LinearModal>
          ) : (
            <div className="cojeev-lm-gallery flex w-full max-w-5xl flex-col gap-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {ART_STUDIES.map((item, idx) => (
                  <div
                    key={item.id}
                    className={cn(
                      "rounded-[26px] transition-opacity",
                      galleryFocus === idx
                        ? "ring-2 ring-pink-400/70 ring-offset-2 ring-offset-background"
                        : "opacity-95 hover:opacity-100",
                    )}
                    onMouseEnter={() => setGalleryFocus(idx)}
                  >
                    <LinearModal
                      variant="card"
                      quiet={quiet}
                      portalContainer={frameEl}
                      open={activeId === item.id}
                      onOpenChange={(o) => {
                        setGalleryFocus(idx);
                        setActiveId(o ? item.id : null);
                      }}
                      eyebrow={item.eyebrow}
                      title={item.title}
                      description={item.description}
                      src={item.src}
                      alt={item.alt}
                    >
                      {item.paragraphs.map((p, pIdx) => (
                        <p key={pIdx}>{p}</p>
                      ))}
                    </LinearModal>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between border-t border-border/60 pt-3">
                <span className="text-xs text-muted-foreground tabular-nums">
                  {galleryFocus + 1} / {ART_STUDIES.length} · {ART_STUDIES[galleryFocus].title}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="上一项"
                    onClick={() =>
                      setGalleryFocus(
                        (i) => (i - 1 + ART_STUDIES.length) % ART_STUDIES.length,
                      )
                    }
                    className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground hover:bg-muted"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="下一项"
                    onClick={() =>
                      setGalleryFocus((i) => (i + 1) % ART_STUDIES.length)
                    }
                    className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground hover:bg-muted"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveId(ART_STUDIES[galleryFocus].id)}
                    className="ml-1 cursor-pointer rounded-full bg-foreground px-3.5 py-1.5 text-xs font-medium text-background hover:opacity-90"
                  >
                    展开当前项
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
