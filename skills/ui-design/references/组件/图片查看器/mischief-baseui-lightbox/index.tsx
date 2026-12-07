// 来源：https://ui.tinkererslabs.com/docs/components/lightbox/ | 许可证：MIT（Tinkerers-Labs/mischief-ui）
// 移植说明：完整移植原作基于 @base-ui/react/dialog 的 Lightbox（焦点管理、finalFocus 回退、左右方向键循环切图、Esc 关闭、底部渐变图注/描述/帧计数与右上角一键下载原图）；将 Dialog.Portal 通过 container 挂载到卡片容器内并以 modal="trap-focus" 与 absolute 替代 fixed 避免锁页溢出，补齐暗色模式背景适配，图片使用离线高精 SVG。

import * as React from "react";
import { Maximize2 } from "lucide-react";
import { Lightbox, type GalleryImage } from "./lightbox";

function makeArt(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

const IMAGES: GalleryImage[] = [
  {
    id: "nordic-coast",
    alt: "Nordic basalt coast at blue hour",
    caption: "Basalt Coastline, Iceland",
    description: "Long exposure across volcanic sea stacks after sunset · 24mm f/8",
    width: 1200,
    height: 800,
    downloadName: "basalt-coastline.svg",
    src: makeArt(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
        <defs>
          <linearGradient id="m1s" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0d1b2a"/>
            <stop offset="55%" stop-color="#2c4a6b"/>
            <stop offset="100%" stop-color="#89a8c4"/>
          </linearGradient>
          <linearGradient id="m1w" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#4e6e8e"/>
            <stop offset="100%" stop-color="#0b1522"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="470" fill="url(#m1s)"/>
        <rect y="468" width="1200" height="332" fill="url(#m1w)"/>
        <path d="M0 470 L180 265 L320 350 L440 245 L560 470 Z" fill="#17202b"/>
        <polygon points="730,470 765,240 810,275 840,470" fill="#131b24"/>
        <polygon points="870,470 915,310 955,340 990,470" fill="#1c2633"/>
        <g stroke="#d4e4f4" stroke-opacity="0.28" stroke-width="3">
          <line x1="120" y1="520" x2="540" y2="520"/>
          <line x1="420" y1="570" x2="980" y2="570"/>
          <line x1="180" y1="635" x2="760" y2="635"/>
          <line x1="560" y1="705" x2="1080" y2="705"/>
        </g>
      </svg>
    `),
  },
  {
    id: "concrete-atrium",
    alt: "Daylight falling across brutalist concrete atrium",
    caption: "Concrete Atrium Study",
    description: "Direct skylight slicing diagonally across cast concrete piers",
    width: 1200,
    height: 800,
    downloadName: "concrete-atrium.svg",
    src: makeArt(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
        <rect width="1200" height="800" fill="#1f2329"/>
        <polygon points="0,0 520,0 380,800 0,800" fill="#323842"/>
        <polygon points="520,0 1200,0 1200,800 380,800" fill="#6f7782"/>
        <polygon points="520,0 940,0 640,800 380,800" fill="#e6e9ed"/>
        <polygon points="640,800 940,0 1050,0 820,800" fill="#b4bbc4"/>
        <rect x="88" y="120" width="210" height="560" fill="#171a1f"/>
        <line x1="0" y1="680" x2="1200" y2="680" stroke="#111418" stroke-width="6"/>
      </svg>
    `),
  },
  {
    id: "kyoto-bamboo",
    alt: "Sunlight filtering through tall bamboo grove",
    caption: "Arashiyama Morning Light",
    description: "Warm shafts of sun between vertical bamboo stalks · 50mm f/2",
    width: 1200,
    height: 800,
    downloadName: "arashiyama-bamboo.svg",
    src: makeArt(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
        <defs>
          <linearGradient id="m3b" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1b3a24"/>
            <stop offset="100%" stop-color="#0b1a10"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="800" fill="url(#m3b)"/>
        <polygon points="440,0 620,0 920,800 540,800" fill="#fef08a" opacity="0.22"/>
        <g fill="#2e5c3a">
          <rect x="110" y="0" width="32" height="800"/>
          <rect x="260" y="0" width="22" height="800" opacity="0.75"/>
          <rect x="380" y="0" width="40" height="800"/>
          <rect x="590" y="0" width="28" height="800" opacity="0.82"/>
          <rect x="740" y="0" width="46" height="800"/>
          <rect x="920" y="0" width="30" height="800" opacity="0.8"/>
          <rect x="1060" y="0" width="38" height="800"/>
        </g>
        <g stroke="#73a96f" stroke-opacity="0.45" stroke-width="4">
          <line x1="110" y1="180" x2="142" y2="180"/>
          <line x1="110" y1="440" x2="142" y2="440"/>
          <line x1="380" y1="260" x2="420" y2="260"/>
          <line x1="380" y1="540" x2="420" y2="540"/>
          <line x1="740" y1="220" x2="786" y2="220"/>
          <line x1="740" y1="490" x2="786" y2="490"/>
        </g>
      </svg>
    `),
  },
  {
    id: "red-dunes",
    alt: "Wind-carved desert sand dunes at golden hour",
    caption: "Sossusvlei Dune Crest",
    description: "Sharp shadow line dividing lit ochre sand and deep indigo shade",
    width: 1200,
    height: 800,
    downloadName: "sossusvlei-dunes.svg",
    src: makeArt(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
        <defs>
          <linearGradient id="m4s" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1d3557"/>
            <stop offset="60%" stop-color="#457b9d"/>
            <stop offset="100%" stop-color="#f4d8b5"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="440" fill="url(#m4s)"/>
        <path d="M0 440 Q320 265 650 385 T1200 325 L1200 800 L0 800 Z" fill="#d97736"/>
        <path d="M650 385 C740 490 790 610 830 800 L1200 800 L1200 325 Z" fill="#7c2d12"/>
        <path d="M0 570 Q280 420 520 555 T1200 540 L1200 800 L0 800 Z" fill="#ea8c44"/>
        <path d="M520 555 C600 645 645 720 695 800 L1200 800 L1200 540 Z" fill="#5c1d0c"/>
      </svg>
    `),
  },
  {
    id: "alpine-cabin",
    alt: "Timber cabin under alpine stars",
    caption: "Dolomites Timber Hut",
    description: "Warm tungsten window glow beneath clear autumn night sky",
    width: 1200,
    height: 800,
    downloadName: "dolomites-hut.svg",
    src: makeArt(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
        <defs>
          <linearGradient id="m5s" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#080c1a"/>
            <stop offset="100%" stop-color="#1c2a4a"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="800" fill="url(#m5s)"/>
        <g fill="#f8fafc" opacity="0.82">
          <circle cx="140" cy="110" r="2.2"/><circle cx="290" cy="70" r="1.8"/>
          <circle cx="480" cy="130" r="2.5"/><circle cx="670" cy="85" r="2"/>
          <circle cx="880" cy="120" r="2.4"/><circle cx="1040" cy="75" r="1.8"/>
          <circle cx="960" cy="210" r="1.6"/><circle cx="210" cy="220" r="1.6"/>
        </g>
        <path d="M0 540 L260 290 L510 460 L790 245 L1030 430 L1200 340 L1200 800 L0 800 Z" fill="#141e33"/>
        <path d="M0 610 Q420 520 820 600 T1200 570 L1200 800 L0 800 Z" fill="#0d1322"/>
        <polygon points="510,565 600,495 690,565 690,675 510,675" fill="#2c2420"/>
        <rect x="572" y="575" width="56" height="46" rx="4" fill="#fbbf24"/>
        <ellipse cx="600" cy="685" rx="115" ry="26" fill="#fbbf24" opacity="0.22"/>
      </svg>
    `),
  },
  {
    id: "glass-botanical",
    alt: "Victorian glasshouse dome with palm silhouettes",
    caption: "Botanical Conservatory",
    description: "Curved steel ribs and humid morning condensation inside the dome",
    width: 1200,
    height: 800,
    downloadName: "botanical-conservatory.svg",
    src: makeArt(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
        <defs>
          <linearGradient id="m6s" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#c9e4dc"/>
            <stop offset="100%" stop-color="#5d8c7d"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="800" fill="url(#m6s)"/>
        <g fill="none" stroke="#ffffff" stroke-opacity="0.5" stroke-width="5">
          <path d="M100 800 A500 500 0 0 1 1100 800"/>
          <path d="M240 800 A360 500 0 0 1 960 800"/>
          <path d="M400 800 A200 500 0 0 1 800 800"/>
          <line x1="600" y1="300" x2="600" y2="800"/>
          <path d="M165 550 Q600 470 1035 550"/>
        </g>
        <g fill="#194433">
          <ellipse cx="320" cy="720" rx="220" ry="120"/>
          <ellipse cx="860" cy="730" rx="240" ry="130"/>
          <ellipse cx="600" cy="765" rx="260" ry="110" fill="#102f23"/>
        </g>
      </svg>
    `),
  },
].map((item) => ({
  ...item,
  downloadUrl: item.src,
}));

export default function MischiefBaseUILightboxDemo() {
  const [openId, setOpenId] = React.useState<string | null>(null);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const tileRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const lastTriggerRef = React.useRef<HTMLElement | null>(null);

  const openImage = (id: string) => {
    lastTriggerRef.current = tileRefs.current[id] ?? null;
    setOpenId(id);
  };

  return (
    <div className="flex w-full flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>点击任意缩略图打开 Base UI 灯箱 · 支持 ← / → 切图、Esc 关闭与下载原图</span>
        <button
          type="button"
          onClick={() => openImage(IMAGES[0].id)}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
        >
          <Maximize2 className="size-3" />
          打开灯箱
        </button>
      </div>

      <div
        ref={stageRef}
        className="relative min-h-[430px] w-full overflow-hidden rounded-xl border border-border bg-background p-4"
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {IMAGES.map((image, i) => (
            <button
              key={image.id}
              ref={(node) => {
                tileRefs.current[image.id] = node;
              }}
              type="button"
              onClick={() => openImage(image.id)}
              aria-label={`Open ${image.alt}`}
              className="group relative flex flex-col overflow-hidden rounded-lg border border-border bg-muted text-left outline-none transition-transform duration-150 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="aspect-[3/2] w-full overflow-hidden bg-zinc-900">
                <img
                  src={image.src}
                  alt={image.alt}
                  className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex items-center justify-between gap-2 px-2.5 py-2">
                <span className="truncate text-xs font-medium text-foreground">
                  {image.caption}
                </span>
                <span className="shrink-0 font-mono text-[10px] text-muted-foreground tabular-nums">
                  0{i + 1}
                </span>
              </div>
            </button>
          ))}
        </div>

        <Lightbox
          images={IMAGES}
          openId={openId}
          onOpenIdChange={setOpenId}
          finalFocus={lastTriggerRef}
          portalContainer={stageRef}
        />
      </div>
    </div>
  );
}
