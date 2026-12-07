import * as React from "react";
import { ArrowRight, Pause, Play, Video, X } from "lucide-react";
import { Badge } from "@/ui/badge";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "./card";

export interface VideoTestimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  category: "fintech" | "saas" | "ai";
  quote: string;
  duration: string;
  metricHighlight: string;
  metricLabel: string;
}

export interface SocialProofVideoWallProps {
  title?: string;
  description?: string;
  testimonials?: VideoTestimonial[];
  className?: string;
}

const DEFAULT_TESTIMONIALS: VideoTestimonial[] = [
  {
    id: "story-1",
    name: "Elena Rostova",
    role: "Staff Frontend Architect",
    company: "FinFlow Global",
    category: "fintech",
    quote:
      "Unbundled components gave our core engineering team complete ownership over PCI-compliant ledger tables without maintaining a bloated bespoke fork.",
    duration: "2:14",
    metricHighlight: "4.2x Faster",
    metricLabel: "Sprint delivery velocity",
  },
  {
    id: "story-2",
    name: "Marcus Vance",
    role: "VP of Engineering",
    company: "Synthetix AI",
    category: "ai",
    quote:
      "Our AI canvas needed sub-millisecond AST updates. Copying pure Vue and React primitives eliminated hours of npm dependency version conflicts.",
    duration: "1:48",
    metricHighlight: "-380 KB",
    metricLabel: "Zero runtime bundle overhead",
  },
  {
    id: "story-3",
    name: "Sarah Chen",
    role: "Head of Product Design",
    company: "Linearis Cloud",
    category: "saas",
    quote:
      "The Tailwind v4 token system and OKLCH color palettes match our design system tokens 1:1. Zero translation friction between Figma and code.",
    duration: "3:05",
    metricHighlight: "100% Token Sync",
    metricLabel: "Figma to code parity",
  },
  {
    id: "story-4",
    name: "Devon Wright",
    role: "Principal Engineer",
    company: "OmniStream Data",
    category: "saas",
    quote:
      "We replaced 14 disparate npm UI libraries with a single clean registry pull. Full keyboard ergonomics and ARIA compliance right out of the box.",
    duration: "2:30",
    metricHighlight: "14 -> 1",
    metricLabel: "Vendor dependency consolidation",
  },
];

function parseDurationToSeconds(duration: string): number {
  const [m, s] = duration.split(":").map(Number);
  return (m || 0) * 60 + (s || 0);
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function SocialProofVideoWall({
  title = "Trusted by world-class design engineers and platform architects.",
  description = "Discover how high-velocity engineering organizations leverage unbundled UI primitives to build ultra-fast, accessible products.",
  testimonials = DEFAULT_TESTIMONIALS,
  className,
}: SocialProofVideoWallProps) {
  const [selectedCategory, setSelectedCategory] = React.useState<
    "all" | "fintech" | "saas" | "ai"
  >("all");
  const [activeVideo, setActiveVideo] =
    React.useState<VideoTestimonial | null>(null);
  const [isPlaying, setIsPlaying] = React.useState(true);
  const [elapsed, setElapsed] = React.useState(0);

  const filteredTestimonials = React.useMemo(() => {
    if (selectedCategory === "all") return testimonials;
    return testimonials.filter((t) => t.category === selectedCategory);
  }, [testimonials, selectedCategory]);

  React.useEffect(() => {
    if (!activeVideo) return;
    setIsPlaying(true);
    setElapsed(0);
  }, [activeVideo]);

  React.useEffect(() => {
    if (!activeVideo || !isPlaying) return;
    const total = parseDurationToSeconds(activeVideo.duration);
    const timer = window.setInterval(() => {
      setElapsed((prev) => (prev >= total ? 0 : prev + 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeVideo, isPlaying]);

  const totalSec = activeVideo
    ? parseDurationToSeconds(activeVideo.duration)
    : 1;
  const progressPct = Math.min(100, (elapsed / Math.max(1, totalSec)) * 100);

  return (
    <section
      data-slot="social-proof-video-wall"
      className={cn(
        "@container relative overflow-hidden rounded-xl bg-background py-6 @2xl:py-12",
        className,
      )}
    >
      <div className="mx-auto max-w-7xl px-3 @md:px-5 @2xl:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl space-y-3 text-center">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className="group inline-flex cursor-pointer items-center gap-2 rounded-full border border-border/80 bg-secondary/60 px-3.5 py-1 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-secondary"
          >
            <Video className="size-3.5 text-primary" />
            <span>Engineering Case Studies</span>
            <ArrowRight className="size-3 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
          </button>

          <h2 className="text-xl font-bold tracking-tight text-foreground @lg:text-2xl @2xl:text-3xl">
            {title}
          </h2>

          <p className="text-xs text-muted-foreground @lg:text-sm @2xl:text-base">
            {description}
          </p>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {(
              [
                { id: "all", label: "All Customer Stories" },
                { id: "saas", label: "Enterprise SaaS" },
                { id: "fintech", label: "Fintech & Security" },
                { id: "ai", label: "AI & Data Platforms" },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                aria-pressed={selectedCategory === cat.id}
                className={cn(
                  "cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                  selectedCategory === cat.id
                    ? "border-primary bg-primary/10 font-semibold text-primary"
                    : "border-border bg-card text-muted-foreground hover:text-foreground",
                )}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Video Grid (2x2) */}
        <div className="mt-7 grid grid-cols-1 gap-4 @lg:grid-cols-2 @xl:gap-5">
          {filteredTestimonials.map((item) => (
            <Card
              key={item.id}
              className="group relative flex flex-col justify-between overflow-hidden border-border bg-card shadow-xs transition-colors hover:border-primary/40 hover:shadow-sm"
            >
              <CardContent className="space-y-4 p-4 @xl:p-5">
                {/* Simulated Video Preview Banner */}
                <button
                  type="button"
                  aria-label={`Play case study by ${item.name} from ${item.company}`}
                  className="group/video relative flex aspect-16/9 w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/60 text-left"
                  onClick={() => setActiveVideo(item)}
                >
                  {/* Center Play Icon */}
                  <div className="flex size-11 items-center justify-center rounded-full bg-background/90 text-primary shadow-md transition-transform group-hover/video:scale-110">
                    <Play className="size-5 fill-primary pl-0.5" />
                  </div>

                  {/* Bottom Right Pill (Duration) */}
                  <div className="absolute right-2.5 bottom-2.5 rounded bg-background/80 px-2 py-0.5 font-mono text-xs font-medium text-foreground backdrop-blur-xs">
                    {item.duration}
                  </div>

                  {/* Top Left Tag */}
                  <div className="absolute top-2.5 left-2.5">
                    <Badge
                      variant="outline"
                      className="border-border/80 bg-background/80 font-mono text-[11px] tracking-wider uppercase backdrop-blur-xs"
                    >
                      {item.company}
                    </Badge>
                  </div>
                </button>

                {/* Quote & Speaker Details */}
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed text-muted-foreground italic">
                    &ldquo;{item.quote}&rdquo;
                  </p>

                  <div className="flex items-center justify-between gap-2 border-t border-border/80 pt-3">
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-foreground">
                        {item.name}
                      </div>
                      <div className="truncate text-[11px] text-muted-foreground">
                        {item.role} &bull; {item.company}
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <div className="font-mono text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        {item.metricHighlight}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {item.metricLabel}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Video Modal Simulation — scoped inside container */}
      {activeVideo && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={`${activeVideo.company} case study video`}
          className="absolute inset-0 z-50 flex items-start justify-center bg-background/80 p-4 pt-10 backdrop-blur-sm"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="sticky top-6 w-full max-w-lg space-y-4 rounded-xl border border-border bg-card p-5 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Video className="size-4 text-primary" />
                <span className="text-sm font-bold text-foreground">
                  {activeVideo.company} &bull; Architecture Deep-Dive
                </span>
              </div>
              <button
                type="button"
                aria-label="Close video modal"
                className="cursor-pointer rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                onClick={() => setActiveVideo(null)}
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Video Play Area */}
            <div className="relative flex aspect-16/9 w-full flex-col items-center justify-center space-y-2 overflow-hidden rounded-lg border border-border bg-muted/50 p-6 text-center">
              <button
                type="button"
                aria-label={isPlaying ? "Pause video" : "Play video"}
                onClick={() => setIsPlaying((p) => !p)}
                className={cn(
                  "flex size-14 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105",
                  isPlaying && "animate-pulse",
                )}
              >
                {isPlaying ? (
                  <Pause className="size-6 fill-primary-foreground" />
                ) : (
                  <Play className="size-6 fill-primary-foreground pl-0.5" />
                )}
              </button>
              <div className="text-xs font-bold text-foreground">
                {isPlaying
                  ? "Streaming Case Study (HD 1080p)"
                  : "Paused (HD 1080p)"}
              </div>
              <div className="text-xs text-muted-foreground">
                {activeVideo.name} &bull; {activeVideo.role}
              </div>

              {/* Playback scrubber bar */}
              <div className="absolute inset-x-3 bottom-2.5 flex items-center gap-2 text-[11px] font-mono text-muted-foreground">
                <span>{formatSeconds(elapsed)}</span>
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full bg-primary transition-[width] duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span>{activeVideo.duration}</span>
              </div>
            </div>

            <div className="text-xs leading-relaxed text-muted-foreground">
              &ldquo;{activeVideo.quote}&rdquo;
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
