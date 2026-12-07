// 自建仿制：参考 https://www.shadcnblocks.com/block/blogpost24，不是原作代码
import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";

const TOTAL_DURATION_SEC = 492; // 8:12
const SPEED_OPTIONS = [1, 1.25, 1.5, 2, 0.75] as const;

function formatClock(sec: number): string {
  const clamped = Math.max(0, Math.min(TOTAL_DURATION_SEC, Math.floor(sec)));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** 内联 SVG 作者头像，避免外链断图 */
function AuthorAvatar() {
  return (
    <span
      aria-hidden
      className="inline-flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sky-100 ring-1 ring-black/10 dark:bg-sky-950 dark:ring-white/15"
    >
      <svg viewBox="0 0 32 32" className="size-full">
        <defs>
          <linearGradient id="bp24-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#93c5fd" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" fill="url(#bp24-bg)" />
        <circle cx="16" cy="12.5" r="5.2" fill="#f3c6a5" />
        <path
          d="M11 11.4c.4-3.2 2.4-4.8 5.2-4.8 2.8 0 4.6 1.7 4.9 4.7-.9-.9-2.2-1.4-4.9-1.4-2.5 0-4 .5-5.2 1.5Z"
          fill="#262626"
        />
        <path
          d="M6.5 31c1.1-5.6 4.7-8.4 9.5-8.4s8.4 2.8 9.5 8.4H6.5Z"
          fill="#1f2937"
        />
      </svg>
    </span>
  );
}

export default function ShadcnblocksBlogpost24Demo() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);
  const [speedIdx, setSpeedIdx] = useState(0);
  const [isStuck, setIsStuck] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);

  const speed = SPEED_OPTIONS[speedIdx];

  // 监测音频条是否进入吸顶状态（基于卡片内滚动容器）
  useEffect(() => {
    const root = scrollContainerRef.current;
    const target = sentinelRef.current;
    if (!root || !target) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        setIsStuck(!entry.isIntersecting);
      },
      { root, threshold: 0 },
    );
    io.observe(target);
    return () => io.disconnect();
  }, []);

  // 按倍速推进播放时间
  useEffect(() => {
    if (!isPlaying || isDragging) return;
    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = ((now - last) / 1000) * speed;
      last = now;
      setCurrentSec((prev) => {
        const next = prev + dt;
        if (next >= TOTAL_DURATION_SEC) {
          setIsPlaying(false);
          return TOTAL_DURATION_SEC;
        }
        return next;
      });
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isDragging, speed]);

  const seekBy = useCallback((deltaSec: number) => {
    setCurrentSec((prev) =>
      Math.max(0, Math.min(TOTAL_DURATION_SEC, prev + deltaSec)),
    );
  }, []);

  const cycleSpeed = () => {
    setSpeedIdx((i) => (i + 1) % SPEED_OPTIONS.length);
  };

  const togglePlay = () => {
    setIsPlaying((p) => {
      if (!p && currentSec >= TOTAL_DURATION_SEC - 0.5) {
        setCurrentSec(0);
      }
      return !p;
    });
  };

  const updateSliderFromClientX = useCallback((clientX: number) => {
    const rect = sliderRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    setCurrentSec(ratio * TOTAL_DURATION_SEC);
  }, []);

  const onSliderDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateSliderFromClientX(e.clientX);
  };

  const onSliderMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateSliderFromClientX(e.clientX);
  };

  const onSliderUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const progressPct = (currentSec / TOTAL_DURATION_SEC) * 100;

  return (
    <div className="w-full">
      {/* 卡片内可滚动文章容器：向下滚动即可触发顶部吸顶音频条 */}
      <div
        ref={scrollContainerRef}
        className="relative h-[520px] w-full overflow-y-auto rounded-2xl border border-border bg-background text-foreground shadow-xs"
      >
        <article className="mx-auto max-w-[660px] px-5 pt-8 pb-14 sm:px-8">
          {/* 文章元信息与标题 */}
          <header className="text-center">
            <p className="text-xs font-normal text-muted-foreground sm:text-[13px]">
              Development · March 18, 2026
            </p>
            <h1 className="mt-3 text-2xl font-bold tracking-[-0.03em] leading-[1.12] text-foreground sm:text-[32px]">
              Building the perfect blog post with shadcn/ui
            </h1>
            <p className="mx-auto mt-3.5 max-w-[500px] text-[13.5px] leading-relaxed text-muted-foreground sm:text-[14.5px]">
              I rebuilt my blog on shadcn/ui expecting a weekend project. What I
              got was a better way to think about components, layouts, and the
              code I actually own.
            </p>
            <div className="mt-4 flex items-center justify-center gap-2">
              <AuthorAvatar />
              <span className="text-[13px] font-medium text-foreground">
                Jack Walsh
              </span>
            </div>
          </header>

          {/* 吸顶监测哨兵 */}
          <div ref={sentinelRef} className="mt-6 h-px w-full" aria-hidden />

          {/* 吸顶迷你音频播放条 */}
          <div
            className={cn(
              "sticky top-3 z-20 mb-7 rounded-xl border border-border bg-background/95 px-3.5 py-2.5 backdrop-blur-md transition-shadow duration-200",
              isStuck
                ? "shadow-[0_8px_24px_-8px_rgba(0,0,0,0.14)] dark:shadow-[0_8px_28px_-8px_rgba(0,0,0,0.6)]"
                : "shadow-[0_1px_2px_rgba(0,0,0,0.03)]",
            )}
          >
            <div className="flex items-center gap-3">
              {/* 圆形播放/暂停按钮 */}
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause article audio" : "Listen to this article"}
                className={cn(
                  "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors",
                  isPlaying
                    ? "bg-neutral-700 text-white hover:bg-neutral-800 dark:bg-neutral-200 dark:text-neutral-950"
                    : "bg-foreground text-background hover:bg-foreground/90",
                )}
              >
                {isPlaying ? (
                  <Pause className="size-4 fill-current" />
                ) : (
                  <Play className="size-4 translate-x-[1px] fill-current" />
                )}
              </button>

              {/* 标题、时间与拖拽滑块 */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium text-foreground">
                    Listen to this article
                  </span>
                  <span className="shrink-0 text-[11.5px] text-muted-foreground tabular-nums">
                    {formatClock(currentSec)} / {formatClock(TOTAL_DURATION_SEC)}
                  </span>
                </div>

                <div
                  ref={sliderRef}
                  role="slider"
                  aria-label="Audio progress"
                  aria-valuemin={0}
                  aria-valuemax={TOTAL_DURATION_SEC}
                  aria-valuenow={Math.floor(currentSec)}
                  tabIndex={0}
                  onPointerDown={onSliderDown}
                  onPointerMove={onSliderMove}
                  onPointerUp={onSliderUp}
                  onPointerCancel={onSliderUp}
                  className="relative mt-1.5 flex h-4 w-full cursor-pointer items-center touch-none"
                >
                  <div className="h-[4px] w-full overflow-hidden rounded-full bg-muted">
                    <div
                      style={{ width: `${progressPct}%` }}
                      className="h-full rounded-full bg-foreground"
                    />
                  </div>
                  <span
                    style={{ left: `${progressPct}%` }}
                    className={cn(
                      "pointer-events-none absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-foreground bg-background shadow-2xs transition-transform",
                      isDragging && "scale-115",
                    )}
                  />
                </div>
              </div>

              {/* -15s / +15s 与倍速切换 */}
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => seekBy(-15)}
                  title="Rewind 15 seconds"
                  aria-label="Rewind 15 seconds"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-foreground/80 transition-colors hover:bg-accent hover:text-foreground"
                >
                  <RotateCcw className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => seekBy(15)}
                  title="Forward 15 seconds"
                  aria-label="Forward 15 seconds"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-foreground/80 transition-colors hover:bg-accent hover:text-foreground"
                >
                  <RotateCw className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={cycleSpeed}
                  title="Change playback speed"
                  aria-label={`Playback speed ${speed}x`}
                  className="ml-1 inline-flex h-8 min-w-[42px] cursor-pointer items-center justify-center rounded-md border border-border bg-background px-2 text-xs font-medium text-foreground tabular-nums shadow-2xs transition-colors hover:bg-accent"
                >
                  {speed}×
                </button>
              </div>
            </div>
          </div>

          {/* 正文内容 */}
          <div className="space-y-4 text-[14px] leading-[1.7] text-foreground/85">
            <h2 className="text-[19px] font-bold tracking-[-0.02em] text-foreground">
              I was tired of fighting my UI library
            </h2>
            <p>
              I have rebuilt my blog four times in six years. Each time I picked
              a popular component library, and each time I ended up in the same
              place, rebuilding many components from scratch.
            </p>
            <p>
              So when people started talking about{" "}
              <span className="underline underline-offset-4">shadcn/ui</span>, I
              was skeptical. Another library? But it is{" "}
              <strong className="font-semibold text-foreground">
                not a library
              </strong>
              . You run a command, and the source code for a button lands in
              your project. Not a package. Not a wrapper.{" "}
              <em className="italic">The actual file.</em>
            </p>
            <p>
              That sounds like a small detail. It is not. It changes who is in
              charge of your UI, and it took me a few weeks to realize how much
              I had been designing around other people&apos;s decisions.
            </p>

            <h2 className="pt-3 text-[18px] font-bold tracking-[-0.02em] text-foreground">
              What owning the code actually means
            </h2>
            <p>
              With a traditional library, customization is a negotiation. You
              read the docs, find the right prop, and hope the maintainers
              anticipated your use case. With shadcn/ui, you open the file and
              change it.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong className="font-semibold text-foreground">
                  No version lock-in.
                </strong>{" "}
                Upgrades are opt-in, one component at a time.
              </li>
              <li>
                <strong className="font-semibold text-foreground">
                  No theme API to learn.
                </strong>{" "}
                Styling is plain{" "}
                <span className="underline underline-offset-4">
                  Tailwind CSS
                </span>{" "}
                and CSS variables.
              </li>
              <li>
                <strong className="font-semibold text-foreground">
                  Accessibility built in.
                </strong>{" "}
                Under the hood:
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-foreground/75">
                  <li>Radix UI or Base UI handle focus and keyboard behavior</li>
                  <li>ARIA attributes are already wired up</li>
                </ul>
              </li>
            </ul>
            <p>
              I used to think the hard part of a UI library was the components.{" "}
              <strong className="font-semibold text-foreground">
                I was wrong.
              </strong>{" "}
              The hard part was accepting that I could just edit the file.
            </p>
            <blockquote className="border-l-2 border-border pl-4 italic text-muted-foreground">
              &ldquo;The best component library is the one you can delete a line
              from without asking anyone for permission.&rdquo;
            </blockquote>

            <h2 className="pt-3 text-[18px] font-bold tracking-[-0.02em] text-foreground">
              Designing for reading and listening together
            </h2>
            <p>
              Adding an audio companion bar right below the title changes how
              long-form writing feels. Readers can press play, scrub ahead in
              fifteen-second hops, speed up narration to 1.5×, and scroll down
              through the essay without ever losing their playback controls.
            </p>
            <p>
              Keeping the sticky bar compact—just one crisp row with clear
              hierarchy—means the prose stays front and center while audio
              remains one click away at any scroll depth.
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
