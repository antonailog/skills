// 自建仿制：参考 https://hextaui.com/blocks/reviews，不是原作代码
// 还原特性：顶部商品信息头、左栏总均分 + 5–1 星可点击直方图筛选 + Softness/Breathability/Value 5 段式多维评分条 + Size 尺码落点标尺 + Write a review 弹窗、右栏 Customer photos 横滑晒图带与框内灯箱 + 关键词搜索 / With photos / 排序下拉 + 已购认证长评展开 + 有用/无用投票与加载更多。

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Image as ImageIcon,
  ImagePlus,
  PenLine,
  Search,
  Star,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ATTRIBUTE_SCORES,
  INITIAL_REVIEWS,
  PRESET_UPLOAD_PHOTOS,
  PRODUCT_INFO,
  type FitValue,
  type ProductReview,
  type ReviewPhoto,
} from "./data";

type SortKey = "helpful" | "recent" | "highest" | "lowest";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "helpful", label: "Most helpful" },
  { key: "recent", label: "Most recent" },
  { key: "highest", label: "Highest rated" },
  { key: "lowest", label: "Lowest rated" },
];

const RATING_LABELS: Record<number, string> = {
  0: "Select a rating",
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very good",
  5: "Excellent",
};

const FIT_OPTIONS: FitValue[] = ["Runs small", "True to size", "Runs large"];

function StarDisplay({
  value,
  size = "sm",
}: {
  value: number;
  size?: "xs" | "sm" | "md";
}) {
  const dim =
    size === "md" ? "size-4" : size === "xs" ? "size-3" : "size-3.5";

  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`${value.toFixed(1)} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const fill = Math.min(1, Math.max(0, value - (star - 1)));
        return (
          <span key={star} className={cn("relative inline-block shrink-0", dim)}>
            <Star
              className={cn(
                dim,
                "fill-muted text-muted-foreground/25 dark:fill-neutral-800 dark:text-neutral-700",
              )}
            />
            {fill > 0 && (
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${Math.round(fill * 100)}%` }}
              >
                <Star className={cn(dim, "fill-foreground text-foreground")} />
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

function SegmentedScoreBar({
  label,
  score,
  lowLabel,
  highLabel,
}: {
  label: string;
  score: number;
  lowLabel: string;
  highLabel: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between text-xs">
        <span className="font-medium text-foreground">{label}</span>
        <span className="tabular-nums text-muted-foreground">
          {score.toFixed(1)}
        </span>
      </div>
      <div className="grid grid-cols-5 gap-1" aria-hidden>
        {[0, 1, 2, 3, 4].map((seg) => {
          const fill = Math.min(1, Math.max(0, score - seg));
          return (
            <div
              key={seg}
              className="h-1.5 overflow-hidden rounded-full bg-muted dark:bg-neutral-800"
            >
              <div
                className="h-full rounded-full bg-foreground transition-[width] duration-300"
                style={{ width: `${Math.round(fill * 100)}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span>{lowLabel}</span>
        <span>{highLabel}</span>
      </div>
    </div>
  );
}

export default function HextaUIReviewsProDemo() {
  const [reviews, setReviews] = useState<ProductReview[]>(INITIAL_REVIEWS);
  const [selectedStar, setSelectedStar] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [withPhotosOnly, setWithPhotosOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>("helpful");
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(5);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [votes, setVotes] = useState<Record<string, "up" | "down" | undefined>>(
    {},
  );
  const [highlightedReviewId, setHighlightedReviewId] = useState<string | null>(
    null,
  );

  // Local non-global overlays (strictly scoped inside card)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [writeModalOpen, setWriteModalOpen] = useState(false);

  // Write review form state
  const [draftRating, setDraftRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftBody, setDraftBody] = useState("");
  const [draftFit, setDraftFit] = useState<FitValue>("True to size");
  const [draftName, setDraftName] = useState("");
  const [draftEmail, setDraftEmail] = useState("");
  const [draftPhotos, setDraftPhotos] = useState<
    { id: string; src: string; alt: string }[]
  >([]);
  const [formError, setFormError] = useState<string | null>(null);

  const sortWrapRef = useRef<HTMLDivElement | null>(null);
  const reviewRefs = useRef<Record<string, HTMLElement | null>>({});

  // Close sort menu on outside pointerdown inside document
  useEffect(() => {
    if (!sortMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (
        sortWrapRef.current &&
        !sortWrapRef.current.contains(e.target as Node)
      ) {
        setSortMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [sortMenuOpen]);

  // Derived statistics
  const stats = useMemo(() => {
    const total = reviews.length;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    const avg = total ? sum / total : 0;
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let fitSum = 0;
    for (const r of reviews) {
      counts[r.rating] = (counts[r.rating] ?? 0) + 1;
      fitSum += r.fit === "Runs small" ? 0 : r.fit === "Runs large" ? 100 : 50;
    }
    const fitPos = total ? fitSum / total : 50;
    const fitSummary =
      fitPos < 36
        ? "Most say runs small"
        : fitPos > 64
          ? "Most say runs large"
          : "Most say true to size";

    return { total, avg, counts, fitPos, fitSummary };
  }, [reviews]);

  // Flatten all customer photos with back-reference to their review
  const allPhotos: ReviewPhoto[] = useMemo(() => {
    const list: ReviewPhoto[] = [];
    for (const r of reviews) {
      for (const p of r.photos) {
        list.push({ ...p, reviewId: r.id });
      }
    }
    return list;
  }, [reviews]);

  // Filtered and sorted reviews
  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = reviews.filter((r) => {
      if (selectedStar !== null && r.rating !== selectedStar) return false;
      if (withPhotosOnly && r.photos.length === 0) return false;
      if (q) {
        const hay = `${r.title} ${r.body} ${r.author} ${r.variant}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === "helpful") {
      sorted.sort((a, b) => b.helpful - a.helpful || b.timestamp - a.timestamp);
    } else if (sortBy === "recent") {
      sorted.sort((a, b) => b.timestamp - a.timestamp);
    } else if (sortBy === "highest") {
      sorted.sort((a, b) => b.rating - a.rating || b.helpful - a.helpful);
    } else {
      sorted.sort((a, b) => a.rating - b.rating || b.helpful - a.helpful);
    }
    return sorted;
  }, [reviews, selectedStar, withPhotosOnly, searchQuery, sortBy]);

  const displayedReviews = filteredReviews.slice(0, visibleCount);
  const hasFilters =
    selectedStar !== null || withPhotosOnly || searchQuery.trim().length > 0;

  const handleVote = (reviewId: string, dir: "up" | "down") => {
    setVotes((prev) => ({
      ...prev,
      [reviewId]: prev[reviewId] === dir ? undefined : dir,
    }));
  };

  const openPhotoLightbox = (photoId: string) => {
    const idx = allPhotos.findIndex((p) => p.id === photoId);
    if (idx >= 0) setLightboxIndex(idx);
  };

  const handleJumpToReview = (reviewId: string) => {
    setLightboxIndex(null);
    setSelectedStar(null);
    setWithPhotosOnly(false);
    setSearchQuery("");
    const idx = reviews.findIndex((r) => r.id === reviewId);
    if (idx >= visibleCount) {
      setVisibleCount(idx + 2);
    }
    setHighlightedReviewId(reviewId);
    window.setTimeout(() => {
      reviewRefs.current[reviewId]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }, 60);
    window.setTimeout(() => {
      setHighlightedReviewId((curr) => (curr === reviewId ? null : curr));
    }, 1800);
  };

  const toggleDraftPhoto = (preset: { id: string; src: string; alt: string }) => {
    setDraftPhotos((prev) => {
      if (prev.some((p) => p.id === preset.id)) {
        return prev.filter((p) => p.id !== preset.id);
      }
      if (prev.length >= 5) return prev;
      return [...prev, preset];
    });
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (draftRating === 0) {
      setFormError("Please choose an overall star rating.");
      return;
    }
    if (!draftName.trim()) {
      setFormError("Please enter your name.");
      return;
    }
    if (draftBody.trim().length > 0 && draftBody.trim().length < 20) {
      setFormError("Review text must be at least 20 characters, or leave empty.");
      return;
    }

    const now = new Date();
    const formattedDate = now.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const newId = `r-new-${Date.now()}`;
    const newReview: ProductReview = {
      id: newId,
      rating: draftRating as 1 | 2 | 3 | 4 | 5,
      title: draftTitle.trim() || RATING_LABELS[draftRating],
      body:
        draftBody.trim() ||
        "Rated this duvet cover without written notes.",
      author: draftName.trim(),
      verified: true,
      date: formattedDate,
      timestamp: now.getTime(),
      variant: "Stone / Full/Queen",
      fit: draftFit,
      helpful: 0,
      notHelpful: 0,
      photos: draftPhotos.map((p, i) => ({
        id: `${newId}-p-${i}`,
        src: p.src,
        alt: p.alt,
      })),
    };

    setReviews((prev) => [newReview, ...prev]);
    setSortBy("recent");
    setSelectedStar(null);
    setWithPhotosOnly(false);
    setSearchQuery("");
    setWriteModalOpen(false);
    setDraftRating(0);
    setHoverRating(0);
    setDraftTitle("");
    setDraftBody("");
    setDraftFit("True to size");
    setDraftName("");
    setDraftEmail("");
    setDraftPhotos([]);
    setFormError(null);
    setHighlightedReviewId(newId);
    window.setTimeout(() => {
      setHighlightedReviewId((curr) => (curr === newId ? null : curr));
    }, 2000);
  };

  const activePhoto =
    lightboxIndex !== null ? allPhotos[lightboxIndex] ?? null : null;
  const activePhotoReview = activePhoto
    ? reviews.find((r) => r.id === activePhoto.reviewId) ?? null
    : null;

  return (
    <section
      aria-label="Product reviews and ratings"
      className="@container relative w-full rounded-2xl bg-background p-4 text-foreground sm:p-5"
    >
      {/* Top Product Header */}
      <header className="flex items-center gap-3.5 border-b border-border pb-4">
        <img
          src={PRODUCT_INFO.thumbnail}
          alt={PRODUCT_INFO.name}
          width={48}
          height={48}
          draggable={false}
          className="size-12 shrink-0 rounded-xl border border-border/60 object-cover"
        />
        <div className="min-w-0">
          <div className="text-xs text-muted-foreground">
            {PRODUCT_INFO.brand}
          </div>
          <h2 className="truncate text-[16px] font-semibold tracking-tight text-foreground @min-[700px]:text-[18px]">
            {PRODUCT_INFO.name}
          </h2>
        </div>
      </header>

      {/* Main Two-Column Reviews Layout */}
      <div className="mt-5 grid grid-cols-1 gap-7 @min-[540px]:grid-cols-[206px_minmax(0,1fr)] @min-[540px]:gap-6 @min-[760px]:grid-cols-[256px_minmax(0,1fr)] @min-[760px]:gap-10">
        {/* LEFT COLUMN: Summary + Histogram + Attributes + Fit Scale + Write CTA */}
        <aside className="space-y-5">
          <div>
            <h3 className="text-[14px] font-semibold text-foreground">
              Customer reviews
            </h3>
            <div className="mt-2.5 flex items-center gap-3">
              <span className="text-[40px] leading-none font-medium tracking-tight tabular-nums text-foreground">
                {stats.avg.toFixed(1)}
              </span>
              <div className="space-y-1">
                <StarDisplay value={stats.avg} size="sm" />
                <div className="text-xs text-muted-foreground">
                  Based on {stats.total} reviews
                </div>
              </div>
            </div>

            {/* Clickable 5-to-1 Star Histogram */}
            <div
              className="mt-4 space-y-1.5"
              role="group"
              aria-label="Filter reviews by star rating"
            >
              {[5, 4, 3, 2, 1].map((star) => {
                const count = stats.counts[star] ?? 0;
                const pct = stats.total
                  ? Math.round((count / stats.total) * 100)
                  : 0;
                const isSelected = selectedStar === star;
                const isDimmed = selectedStar !== null && !isSelected;

                return (
                  <button
                    key={star}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setSelectedStar((prev) => (prev === star ? null : star))
                    }
                    className={cn(
                      "group flex w-full cursor-pointer items-center gap-2 rounded-md px-1 py-0.5 text-xs transition-opacity",
                      isSelected && "bg-muted/80 ring-1 ring-border",
                      isDimmed && "opacity-45 hover:opacity-80",
                    )}
                  >
                    <span className="flex w-7 shrink-0 items-center gap-0.5 tabular-nums text-foreground">
                      <span>{star}</span>
                      <Star className="size-2.5 fill-muted-foreground/70 text-muted-foreground/70" />
                    </span>
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted dark:bg-neutral-800">
                      <span
                        className="block h-full rounded-full bg-foreground transition-[width] duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </span>
                    <span className="w-8 shrink-0 text-right tabular-nums text-foreground/85">
                      {pct}%
                    </span>
                    <span className="w-5 shrink-0 text-right tabular-nums text-muted-foreground">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-border" />

          {/* Multi-attribute 5-segment bars */}
          <div className="space-y-4">
            {ATTRIBUTE_SCORES.map((attr) => (
              <SegmentedScoreBar
                key={attr.key}
                label={attr.label}
                score={attr.score}
                lowLabel={attr.lowLabel}
                highLabel={attr.highLabel}
              />
            ))}
          </div>

          {/* Fit / Size Scale */}
          <div className="space-y-2 pt-0.5">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="font-medium text-foreground">Size</span>
              <span className="truncate text-[11px] text-muted-foreground">
                {stats.fitSummary}
              </span>
            </div>
            <div className="relative flex h-4 items-center" aria-hidden>
              <div className="h-[1.5px] w-full bg-border" />
              <span className="absolute left-0 size-1.5 rounded-full bg-border" />
              <span className="absolute left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-border" />
              <span className="absolute right-0 size-1.5 rounded-full bg-border" />
              <span
                className="absolute size-2.5 -translate-x-1/2 rounded-full bg-foreground ring-2 ring-background transition-[left] duration-300"
                style={{ left: `${Math.min(96, Math.max(4, stats.fitPos))}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Runs small</span>
              <span>True to size</span>
              <span>Runs large</span>
            </div>
          </div>

          {/* Write a Review Button */}
          <button
            type="button"
            onClick={() => setWriteModalOpen(true)}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-muted/70 active:scale-[0.99]"
          >
            <PenLine className="size-3.5" />
            Write a review
          </button>
        </aside>

        {/* RIGHT COLUMN: Customer Photos + Search/Filter/Sort + Reviews List */}
        <div className="min-w-0 space-y-4">
          {/* Customer Photos Strip */}
          <div>
            <div className="mb-2.5 text-xs font-medium text-foreground">
              Customer photos ({allPhotos.length})
            </div>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {allPhotos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`View customer photo ${idx + 1}: ${photo.alt}`}
                  className="group relative size-[74px] shrink-0 cursor-pointer overflow-hidden rounded-xl border border-border/60 bg-muted transition-transform hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-ring @min-[700px]:size-[84px]"
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    draggable={false}
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Search + With Photos + Sort Toolbar */}
          <div className="flex flex-wrap items-center gap-1.5 @min-[700px]:gap-2">
            <div className="relative min-w-[105px] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search reviews"
                aria-label="Search reviews"
                className="h-8.5 w-full rounded-lg border border-border bg-background pr-7 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground/40 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              aria-pressed={withPhotosOnly}
              onClick={() => setWithPhotosOnly((v) => !v)}
              className={cn(
                "inline-flex h-8.5 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2 text-xs font-medium transition-colors @min-[700px]:px-2.5",
                withPhotosOnly
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-foreground hover:bg-muted/70",
              )}
            >
              <ImageIcon className="size-3.5" />
              With photos
            </button>

            <div ref={sortWrapRef} className="relative shrink-0">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={sortMenuOpen}
                onClick={() => setSortMenuOpen((o) => !o)}
                className="inline-flex h-8.5 cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2 text-xs font-medium text-foreground transition-colors hover:bg-muted/70 @min-[700px]:gap-1.5 @min-[700px]:px-2.5"
              >
                <span>
                  {SORT_OPTIONS.find((o) => o.key === sortBy)?.label}
                </span>
                <ChevronsUpDown className="size-3.5 text-muted-foreground" />
              </button>

              {sortMenuOpen && (
                <div
                  role="listbox"
                  aria-label="Sort reviews"
                  className="absolute right-0 z-20 mt-1.5 w-40 rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg"
                >
                  {SORT_OPTIONS.map((opt) => {
                    const active = opt.key === sortBy;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          setSortBy(opt.key);
                          setSortMenuOpen(false);
                        }}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-muted",
                          active && "font-medium",
                        )}
                      >
                        <span>{opt.label}</span>
                        {active && <Check className="size-3.5" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Count + Active Filter Chips */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              Showing {displayedReviews.length} of {filteredReviews.length}{" "}
              reviews
            </span>
            {hasFilters && (
              <div className="flex flex-wrap items-center gap-1.5">
                {selectedStar !== null && (
                  <button
                    type="button"
                    onClick={() => setSelectedStar(null)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground hover:bg-muted/80"
                  >
                    {selectedStar} stars
                    <X className="size-2.5" />
                  </button>
                )}
                {withPhotosOnly && (
                  <button
                    type="button"
                    onClick={() => setWithPhotosOnly(false)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground hover:bg-muted/80"
                  >
                    With photos
                    <X className="size-2.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedStar(null);
                    setWithPhotosOnly(false);
                    setSearchQuery("");
                  }}
                  className="cursor-pointer text-[11px] underline underline-offset-2 hover:text-foreground"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>

          {/* Reviews List */}
          {displayedReviews.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border py-10 text-center">
              <p className="text-sm font-medium text-foreground">
                No reviews match these filters
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try clearing a star filter or searching with another keyword.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedStar(null);
                  setWithPhotosOnly(false);
                  setSearchQuery("");
                }}
                className="mt-3 cursor-pointer rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {displayedReviews.map((review) => {
                const isLong = review.body.length > 290;
                const isExpanded = !!expandedIds[review.id];
                const shownBody =
                  isLong && !isExpanded
                    ? `${review.body.slice(0, 290).trimEnd()}...`
                    : review.body;
                const vote = votes[review.id];
                const upCount = review.helpful + (vote === "up" ? 1 : 0);
                const downCount =
                  review.notHelpful + (vote === "down" ? 1 : 0);

                return (
                  <article
                    key={review.id}
                    ref={(el) => {
                      reviewRefs.current[review.id] = el;
                    }}
                    className={cn(
                      "py-5 first:pt-2 transition-colors duration-500",
                      highlightedReviewId === review.id &&
                        "rounded-xl bg-muted/60 px-3 -mx-3",
                    )}
                  >
                    {/* Stars + Date */}
                    <div className="flex items-center justify-between gap-2">
                      <StarDisplay value={review.rating} size="xs" />
                      <time className="text-[11.5px] text-muted-foreground">
                        {review.date}
                      </time>
                    </div>

                    {/* Title + Body */}
                    <h4 className="mt-2 text-[13.5px] font-semibold text-foreground">
                      {review.title}
                    </h4>
                    <p className="mt-1.5 text-[12.5px] leading-[1.6] text-foreground/85">
                      {shownBody}
                    </p>
                    {isLong && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedIds((prev) => ({
                            ...prev,
                            [review.id]: !prev[review.id],
                          }))
                        }
                        className="mt-1 cursor-pointer text-xs font-medium text-foreground underline-offset-2 hover:underline"
                      >
                        {isExpanded ? "Read less" : "Read more"}
                      </button>
                    )}

                    {/* Review Photos */}
                    {review.photos.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {review.photos.map((photo) => (
                          <button
                            key={photo.id}
                            type="button"
                            onClick={() => openPhotoLightbox(photo.id)}
                            aria-label={`Inspect photo: ${photo.alt}`}
                            className="size-14 cursor-pointer overflow-hidden rounded-lg border border-border/60 bg-muted transition-transform hover:scale-105"
                          >
                            <img
                              src={photo.src}
                              alt={photo.alt}
                              draggable={false}
                              className="size-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Author + Verified Badge + Variant */}
                    <div className="mt-3.5 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-foreground">
                          {review.author}
                        </span>
                        {review.verified && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10.5px] font-medium text-foreground/80">
                            <CheckCircle2 className="size-3 text-emerald-600 dark:text-emerald-400" />
                            Verified buyer
                          </span>
                        )}
                      </div>
                      <div className="text-[11.5px] text-muted-foreground">
                        {review.variant} · {review.fit}
                      </div>
                    </div>

                    {/* Helpful Votes */}
                    <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                      <span>Was this helpful?</span>
                      <button
                        type="button"
                        aria-pressed={vote === "up"}
                        onClick={() => handleVote(review.id, "up")}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 text-[11.5px] tabular-nums transition-colors",
                          vote === "up"
                            ? "border-foreground bg-foreground text-background"
                            : "border-border bg-background text-foreground/80 hover:bg-muted/70",
                        )}
                      >
                        <ThumbsUp className="size-3" />
                        {upCount}
                      </button>
                      <button
                        type="button"
                        aria-pressed={vote === "down"}
                        onClick={() => handleVote(review.id, "down")}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 text-[11.5px] tabular-nums transition-colors",
                          vote === "down"
                            ? "border-foreground bg-foreground text-background"
                            : "border-border bg-background text-foreground/80 hover:bg-muted/70",
                        )}
                      >
                        <ThumbsDown className="size-3" />
                        {downCount}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Show More / Fewer */}
          {filteredReviews.length > 5 && (
            <div className="flex justify-center pt-1">
              {visibleCount < filteredReviews.length ? (
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 5)}
                  className="cursor-pointer rounded-lg border border-border bg-background px-4 py-2 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-muted/70"
                >
                  Show more reviews
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setVisibleCount(5)}
                  className="cursor-pointer rounded-lg border border-border bg-background px-4 py-2 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-muted/70"
                >
                  Show fewer reviews
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* SCOPED PHOTO LIGHTBOX (container-local absolute overlay, no Radix Dialog) */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Customer photos viewer"
          className="absolute inset-0 z-30 flex items-start justify-center rounded-xl bg-black/45 p-3 backdrop-blur-[2px] sm:p-5"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="sticky top-3 w-full max-w-md overflow-hidden rounded-2xl border border-border bg-background p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Customer photos
                </h3>
                <p className="text-[11.5px] text-muted-foreground">
                  {lightboxIndex + 1} of {allPhotos.length}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close photo viewer"
                onClick={() => setLightboxIndex(null)}
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="relative mt-3 aspect-[4/3] w-full overflow-hidden rounded-xl bg-muted">
              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                className="size-full object-cover"
              />
              {allPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + allPhotos.length) %
                          allPhotos.length,
                      )
                    }
                    className="absolute top-1/2 left-2.5 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border/70 bg-background/90 text-foreground shadow-sm transition-transform hover:scale-105"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % allPhotos.length)
                    }
                    className="absolute top-1/2 right-2.5 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border/70 bg-background/90 text-foreground shadow-sm transition-transform hover:scale-105"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </>
              )}
            </div>

            {activePhotoReview && (
              <div className="mt-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <StarDisplay value={activePhotoReview.rating} size="xs" />
                  <span className="text-[11px] text-muted-foreground">
                    {activePhotoReview.date}
                  </span>
                </div>
                <div className="text-xs font-semibold text-foreground">
                  {activePhotoReview.title}
                </div>
                <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {activePhotoReview.body}
                </p>
                <div className="flex items-center justify-between pt-1.5 text-[11.5px]">
                  <span className="text-muted-foreground">
                    {activePhotoReview.author} · {activePhotoReview.variant}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleJumpToReview(activePhotoReview.id)}
                    className="inline-flex cursor-pointer items-center gap-1 font-medium text-foreground hover:underline"
                  >
                    Read review
                    <ArrowRight className="size-3" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SCOPED WRITE A REVIEW MODAL (container-local absolute overlay) */}
      {writeModalOpen && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Write a review"
          className="absolute inset-0 z-30 flex items-start justify-center overflow-y-auto rounded-xl bg-black/45 p-3 backdrop-blur-[2px] sm:p-5"
          onClick={() => setWriteModalOpen(false)}
        >
          <form
            onSubmit={handleSubmitReview}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-background p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-foreground">
                Write a review
              </h3>
              <button
                type="button"
                aria-label="Close write review modal"
                onClick={() => setWriteModalOpen(false)}
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <img
                src={PRODUCT_INFO.thumbnail}
                alt={PRODUCT_INFO.name}
                className="size-9 rounded-lg border border-border/60 object-cover"
              />
              <span className="text-xs font-medium text-foreground">
                {PRODUCT_INFO.name}
              </span>
            </div>

            {/* Overall Rating */}
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-foreground">
                Overall rating
              </span>
              <div className="flex items-center gap-2.5">
                <div
                  className="inline-flex items-center gap-1"
                  onMouseLeave={() => setHoverRating(0)}
                >
                  {[1, 2, 3, 4, 5].map((star) => {
                    const filled = star <= (hoverRating || draftRating);
                    return (
                      <button
                        key={star}
                        type="button"
                        aria-label={`Rate ${star} stars`}
                        onMouseEnter={() => setHoverRating(star)}
                        onClick={() => {
                          setDraftRating(star);
                          setFormError(null);
                        }}
                        className="cursor-pointer p-0.5 transition-transform hover:scale-110"
                      >
                        <Star
                          className={cn(
                            "size-6 transition-colors",
                            filled
                              ? "fill-foreground text-foreground"
                              : "fill-muted text-muted-foreground/30",
                          )}
                        />
                      </button>
                    );
                  })}
                </div>
                <span className="text-xs text-muted-foreground">
                  {RATING_LABELS[hoverRating || draftRating]}
                </span>
              </div>
            </div>

            {/* Title */}
            <div className="space-y-1">
              <label className="block text-xs font-medium text-foreground">
                Title{" "}
                <span className="font-normal text-muted-foreground">
                  Optional
                </span>
              </label>
              <input
                type="text"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder="Sum it up in a few words"
                className="h-9 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground/40 focus:outline-none"
              />
            </div>

            {/* Review */}
            <div className="space-y-1">
              <label className="block text-xs font-medium text-foreground">
                Review{" "}
                <span className="font-normal text-muted-foreground">
                  Optional
                </span>
              </label>
              <textarea
                rows={3}
                value={draftBody}
                onChange={(e) => setDraftBody(e.target.value)}
                placeholder="How does it look, feel and wash? Would you buy it again?"
                className="w-full resize-none rounded-lg border border-border bg-background p-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground/40 focus:outline-none"
              />
              <p className="text-[11px] text-muted-foreground">
                At least 20 characters, or leave it empty to rate only.
              </p>
            </div>

            {/* Size Segmented Control */}
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-foreground">
                Size{" "}
                <span className="font-normal text-muted-foreground">
                  Optional
                </span>
              </span>
              <div className="grid grid-cols-3 overflow-hidden rounded-lg border border-border">
                {FIT_OPTIONS.map((opt) => {
                  const active = draftFit === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setDraftFit(opt)}
                      className={cn(
                        "cursor-pointer border-r border-border py-2 text-xs font-medium transition-colors last:border-r-0",
                        active
                          ? "bg-foreground text-background"
                          : "bg-background text-foreground hover:bg-muted/70",
                      )}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Photos Selector (Preset Sample Photos) */}
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-foreground">
                Photos{" "}
                <span className="font-normal text-muted-foreground">
                  Optional
                </span>
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {PRESET_UPLOAD_PHOTOS.map((preset) => {
                  const picked = draftPhotos.some((p) => p.id === preset.id);
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => toggleDraftPhoto(preset)}
                      className={cn(
                        "relative size-14 cursor-pointer overflow-hidden rounded-lg border transition-all",
                        picked
                          ? "border-foreground ring-2 ring-foreground/25"
                          : "border-dashed border-border opacity-75 hover:opacity-100",
                      )}
                      title={
                        picked
                          ? `Remove ${preset.alt}`
                          : `Attach ${preset.alt}`
                      }
                    >
                      <img
                        src={preset.src}
                        alt={preset.alt}
                        className="size-full object-cover"
                      />
                      <span
                        className={cn(
                          "absolute right-1 bottom-1 flex size-4 items-center justify-center rounded-full text-[10px]",
                          picked
                            ? "bg-foreground text-background"
                            : "bg-background/85 text-foreground",
                        )}
                      >
                        {picked ? (
                          <Check className="size-2.5" />
                        ) : (
                          <ImagePlus className="size-2.5" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-muted-foreground">
                Click thumbnails to attach sample photos (up to 5 photos, 10 MB
                each).
              </p>
            </div>

            {/* Name & Email */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-foreground">
                  Name
                </label>
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => {
                    setDraftName(e.target.value);
                    setFormError(null);
                  }}
                  placeholder="Alex M."
                  className="h-9 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground/40 focus:outline-none"
                />
                <p className="text-[10.5px] text-muted-foreground">
                  Shown with your review.
                </p>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-foreground">
                  Email
                </label>
                <input
                  type="email"
                  value={draftEmail}
                  onChange={(e) => setDraftEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="h-9 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground/40 focus:outline-none"
                />
                <p className="text-[10.5px] text-muted-foreground">
                  Only used to confirm your review.
                </p>
              </div>
            </div>

            {formError && (
              <p className="text-xs font-medium text-destructive">
                {formError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setWriteModalOpen(false)}
                className="cursor-pointer rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground hover:bg-muted/70"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-foreground px-4 py-2 text-xs font-medium text-background transition-opacity hover:opacity-90"
              >
                Submit review
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
