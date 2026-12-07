import * as React from "react";
import {
  CheckCircle2,
  Image as ImageIcon,
  PenLine,
  Star,
  ThumbsUp,
  X,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { cn } from "@/lib/utils";
import { Card } from "./card";
import { Progress } from "./progress";
import { Rating } from "./rating";

export interface ReviewItem {
  id: string;
  author: string;
  initials: string;
  avatar?: string;
  rating: number;
  date: string;
  title: string;
  body: string;
  variant: string;
  verified: boolean;
  helpfulCount: number;
  isHelpful?: boolean;
  photos?: string[];
}

interface RatingBar {
  stars: number;
  percentage: number;
  count: number;
}

interface PhotoGalleryItem {
  id: string;
  url: string;
  alt: string;
  author: string;
}

const ratingBreakdowns: RatingBar[] = [
  { stars: 5, percentage: 78, count: 267 },
  { stars: 4, percentage: 14, count: 48 },
  { stars: 3, percentage: 5, count: 17 },
  { stars: 2, percentage: 2, count: 7 },
  { stars: 1, percentage: 1, count: 3 },
];

const customerPhotos: PhotoGalleryItem[] = [
  {
    id: "p1",
    url: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400&auto=format&fit=crop&q=80",
    alt: "Customer photo of matte navy headphones on wood desk",
    author: "Marcus V.",
  },
  {
    id: "p2",
    url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&auto=format&fit=crop&q=80",
    alt: "Customer photo of headphones studio unboxing",
    author: "Elena R.",
  },
  {
    id: "p3",
    url: "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400&auto=format&fit=crop&q=80",
    alt: "Customer photo of cushioned earpads close up",
    author: "Devon C.",
  },
  {
    id: "p4",
    url: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400&auto=format&fit=crop&q=80",
    alt: "Customer photo wearing headphones in coffee shop",
    author: "Amara D.",
  },
  {
    id: "p5",
    url: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&auto=format&fit=crop&q=80",
    alt: "Customer photo of travel case and cable accessories",
    author: "Liam G.",
  },
  {
    id: "p6",
    url: "https://images.unsplash.com/photo-1545127398-14699f92334b?w=400&auto=format&fit=crop&q=80",
    alt: "Customer photo wearing silver headphones while working",
    author: "Sophia M.",
  },
];

const initialReviews: ReviewItem[] = [
  {
    id: "rev-1",
    author: "Marcus Vance",
    initials: "MV",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&auto=format&fit=crop&q=80",
    rating: 5,
    date: "2 days ago",
    title: "Exceeded all my expectations — best studio acoustic fidelity",
    body: "The soundstage is remarkably wide and bass response is tight without overpowering the mids. Build quality is aerospace-grade, and the memory foam ear cushions remain comfortable even through 8-hour mixing sessions. Multi-device Bluetooth pairing switches directly between MacBook and phone.",
    variant: "Color: Matte Navy · Size: L",
    verified: true,
    helpfulCount: 24,
    isHelpful: false,
    photos: [
      "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&auto=format&fit=crop&q=80",
    ],
  },
  {
    id: "rev-2",
    author: "Elena Rostova",
    initials: "ER",
    avatar:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=160&auto=format&fit=crop&q=80",
    rating: 5,
    date: "1 week ago",
    title: "ANC handles subway roar with zero pressure sensation",
    body: "Active noise cancellation on these is sublime. Unlike other flagships that create an uncomfortable eardrum suction pressure, this feels completely natural. Battery life easily stretches across 4 days of heavy commuting without a recharge.",
    variant: "Color: Silver Frost · Size: M",
    verified: true,
    helpfulCount: 19,
    isHelpful: false,
    photos: [
      "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400&auto=format&fit=crop&q=80",
    ],
  },
  {
    id: "rev-3",
    author: "Devon Chen",
    initials: "DC",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=160&auto=format&fit=crop&q=80",
    rating: 4,
    date: "2 weeks ago",
    title: "Fantastic sound and ergonomics, case could be slightly slimmer",
    body: "Everything about audio reproduction is 10/10. The companion app EQ presets are actually tuned well instead of gimmicky. Only minor critique is the hard-shell travel case is a bit bulky for slim laptop bags, but the protection is undisputed.",
    variant: "Color: Matte Navy · Size: L",
    verified: true,
    helpfulCount: 12,
    isHelpful: false,
    photos: [
      "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400&auto=format&fit=crop&q=80",
    ],
  },
  {
    id: "rev-4",
    author: "Amara Diallo",
    initials: "AD",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&auto=format&fit=crop&q=80",
    rating: 5,
    date: "3 weeks ago",
    title: "Crystal-clear microphone quality for all-day client calls",
    body: "I purchased these primarily for conference calls in a busy open-plan studio. The beamforming microphones filter out nearby background conversations so callers only hear my voice. Lightweight headband design does not induce fatigue.",
    variant: "Color: Space Black · Size: L",
    verified: true,
    helpfulCount: 8,
    isHelpful: false,
  },
];

const extraReviews: ReviewItem[] = [
  {
    id: "rev-5",
    author: "Liam Gallagher",
    initials: "LG",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=160&auto=format&fit=crop&q=80",
    rating: 5,
    date: "1 month ago",
    title: "Premium finish that justifies every single penny",
    body: "The anodized aluminum arms and tactile physical dials feel so much better than finicky touch controls in cold weather. Fast USB-C charging gave me 6 hours of playback from a 15-minute coffee break charge.",
    variant: "Color: Space Black · Size: L",
    verified: true,
    helpfulCount: 15,
    isHelpful: false,
    photos: [
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&auto=format&fit=crop&q=80",
    ],
  },
  {
    id: "rev-6",
    author: "Sophia Martinez",
    initials: "SM",
    avatar:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=160&auto=format&fit=crop&q=80",
    rating: 4,
    date: "1 month ago",
    title: "Great balanced frequency response for classical and jazz",
    body: "Instruments have pinpoint positional separation in spatial mode. The high frequencies are crisp without ever becoming sibilant or harsh at high volume.",
    variant: "Color: Silver Frost · Size: M",
    verified: false,
    helpfulCount: 6,
    isHelpful: false,
  },
];

export function CustomerReviews() {
  const [reviews, setReviews] = React.useState<ReviewItem[]>(initialReviews);
  const [selectedRating, setSelectedRating] = React.useState<number | null>(
    null,
  );
  const [withPhotosOnly, setWithPhotosOnly] = React.useState(false);
  const [verifiedOnly, setVerifiedOnly] = React.useState(false);
  const [sortBy, setSortBy] = React.useState<
    "recent" | "highest" | "lowest" | "helpful"
  >("recent");
  const [isWritingReview, setIsWritingReview] = React.useState(false);
  const [hasLoadedMore, setHasLoadedMore] = React.useState(false);
  const [activePhotoUrl, setActivePhotoUrl] = React.useState<string | null>(
    null,
  );

  // Write review form states
  const [newRating, setNewRating] = React.useState(5);
  const [newAuthor, setNewAuthor] = React.useState("");
  const [newVariant, setNewVariant] = React.useState(
    "Color: Matte Navy · Size: L",
  );
  const [newTitle, setNewTitle] = React.useState("");
  const [newBody, setNewBody] = React.useState("");

  function toggleRatingFilter(stars: number) {
    setSelectedRating((prev) => (prev === stars ? null : stars));
  }

  function resetFilters() {
    setSelectedRating(null);
    setWithPhotosOnly(false);
    setVerifiedOnly(false);
  }

  function toggleHelpful(reviewId: string) {
    setReviews((prev) =>
      prev.map((rev) => {
        if (rev.id === reviewId) {
          const nextIsHelpful = !rev.isHelpful;
          return {
            ...rev,
            isHelpful: nextIsHelpful,
            helpfulCount: nextIsHelpful
              ? rev.helpfulCount + 1
              : rev.helpfulCount - 1,
          };
        }
        return rev;
      }),
    );
  }

  function loadMore() {
    setReviews((prev) => [...prev, ...extraReviews]);
    setHasLoadedMore(true);
  }

  function submitReview() {
    if (!newTitle.trim() || !newBody.trim() || newRating === 0) return;
    const authorName = newAuthor.trim() || "Anonymous User";
    const initials = authorName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

    const created: ReviewItem = {
      id: `rev-${Date.now()}`,
      author: authorName,
      initials,
      rating: newRating,
      date: "Just now",
      title: newTitle.trim(),
      body: newBody.trim(),
      variant: newVariant.trim() || "Color: Matte Navy · Size: L",
      verified: true,
      helpfulCount: 0,
      isHelpful: false,
    };

    setReviews((prev) => [created, ...prev]);
    setNewTitle("");
    setNewBody("");
    setNewAuthor("");
    setNewRating(5);
    setIsWritingReview(false);
  }

  const filteredReviews = React.useMemo(() => {
    let result = [...reviews];

    if (selectedRating !== null) {
      result = result.filter((r) => r.rating === selectedRating);
    }

    if (withPhotosOnly) {
      result = result.filter((r) => r.photos && r.photos.length > 0);
    }

    if (verifiedOnly) {
      result = result.filter((r) => r.verified);
    }

    if (sortBy === "highest") {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "lowest") {
      result.sort((a, b) => a.rating - b.rating);
    } else if (sortBy === "helpful") {
      result.sort((a, b) => b.helpfulCount - a.helpfulCount);
    }

    return result;
  }, [reviews, selectedRating, withPhotosOnly, verifiedOnly, sortBy]);

  return (
    <section
      data-slot="customer-reviews"
      className="@container relative w-full space-y-6 rounded-xl"
    >
      {/* Section Header */}
      <div className="flex flex-col gap-3 @md:flex-row @md:items-center @md:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground @lg:text-2xl">
            Customer Reviews
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground @lg:text-sm">
            Real feedback from verified purchasers
          </p>
        </div>
        <Button
          type="button"
          className="h-9 w-fit cursor-pointer gap-2 text-xs font-medium @lg:text-sm"
          onClick={() => setIsWritingReview(!isWritingReview)}
        >
          <PenLine className="size-4" />
          Write a Review
        </Button>
      </div>

      {/* Ratings Overview Card */}
      <Card className="border-border bg-card p-5 shadow-xs @xl:p-6">
        <div className="grid grid-cols-1 gap-5 @lg:grid-cols-12 @lg:items-center @2xl:gap-7">
          {/* Col 1: Big Rating Display */}
          <div className="flex flex-col items-center justify-center space-y-2 border-b border-border pb-5 text-center @lg:col-span-5 @lg:items-start @lg:border-r @lg:border-b-0 @lg:pr-5 @lg:pb-0 @lg:text-left @2xl:col-span-3">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold tracking-tight text-foreground">
                4.8
              </span>
              <span className="text-sm font-medium text-muted-foreground">
                out of 5
              </span>
            </div>
            <Rating value={4.8} readonly halfIncrements size="medium" />
            <p className="text-xs text-muted-foreground">
              Based on 342 reviews
            </p>
            <Badge
              variant="secondary"
              className="mt-1 gap-1.5 border border-emerald-500/20 bg-emerald-500/10 font-medium text-emerald-700 dark:text-emerald-400"
            >
              <CheckCircle2 className="size-3.5" />
              96% recommend
            </Badge>
          </div>

          {/* Col 2: Rating Distribution Bars */}
          <div className="space-y-1.5 border-b border-border pb-5 @lg:col-span-7 @lg:border-b-0 @lg:pb-0 @2xl:col-span-5 @2xl:border-r @2xl:pr-6">
            {ratingBreakdowns.map((bar) => (
              <button
                key={bar.stars}
                type="button"
                aria-pressed={selectedRating === bar.stars}
                className={cn(
                  "group flex w-full cursor-pointer items-center gap-3 rounded-md px-2 py-1 text-left text-xs transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  selectedRating === bar.stars &&
                    "bg-muted font-semibold ring-1 ring-primary/30",
                )}
                onClick={() => toggleRatingFilter(bar.stars)}
              >
                <span className="flex w-10 shrink-0 items-center gap-1 font-medium text-foreground">
                  {bar.stars}{" "}
                  <Star className="size-3 fill-amber-400 text-amber-400" />
                </span>
                <Progress value={bar.percentage} className="h-2 flex-1" />
                <span className="w-9 shrink-0 text-right font-mono text-muted-foreground group-hover:text-foreground">
                  {bar.percentage}%
                </span>
              </button>
            ))}
          </div>

          {/* Col 3: Customer Photos Gallery */}
          <div className="space-y-2.5 @lg:col-span-12 @lg:border-t @lg:border-border @lg:pt-5 @2xl:col-span-4 @2xl:border-t-0 @2xl:pt-0">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-foreground">
                Customer Photos (48)
              </h4>
              <span className="text-xs text-muted-foreground">Recent</span>
            </div>
            <div className="grid grid-cols-6 gap-2 @2xl:grid-cols-3">
              {customerPhotos.map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  className="group relative aspect-square cursor-pointer overflow-hidden rounded-lg border border-border bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  aria-label={photo.alt}
                  onClick={() => setActivePhotoUrl(photo.url)}
                >
                  <img
                    src={photo.url}
                    alt={photo.alt}
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {index === 5 && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-[11px] font-semibold text-white transition-colors group-hover:bg-black/70">
                      +43 more
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Write a Review Expandable Panel */}
      {isWritingReview && (
        <Card className="border-primary/30 bg-card p-5 shadow-sm">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-foreground">
                Write Your Review
              </h3>
              <Button
                aria-label="Close review form"
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 cursor-pointer text-muted-foreground hover:text-foreground"
                onClick={() => setIsWritingReview(false)}
              >
                <X className="size-4" />
              </Button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Overall Rating
                </label>
                <Rating
                  value={newRating}
                  onValueChange={setNewRating}
                  size="medium"
                  hover
                />
              </div>

              <div className="grid gap-3 @md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-foreground">
                    Your Name
                  </label>
                  <input
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value)}
                    type="text"
                    placeholder="e.g. Alex Morgan"
                    className="flex h-9 w-full rounded-md border border-border bg-background px-3 py-1 text-xs shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-foreground">
                    Purchased Option
                  </label>
                  <input
                    value={newVariant}
                    onChange={(e) => setNewVariant(e.target.value)}
                    type="text"
                    placeholder="e.g. Color: Space Black · Size: L"
                    className="flex h-9 w-full rounded-md border border-border bg-background px-3 py-1 text-xs shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Review Headline
                </label>
                <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  type="text"
                  placeholder="Summarize your experience in one sentence"
                  className="flex h-9 w-full rounded-md border border-border bg-background px-3 py-1 text-xs shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Detailed Feedback
                </label>
                <textarea
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  rows={3}
                  placeholder="What did you like or dislike? How does it perform?"
                  className="flex w-full rounded-md border border-border bg-background px-3 py-2 text-xs shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 cursor-pointer text-xs"
                  onClick={() => setIsWritingReview(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  className="h-8 cursor-pointer text-xs"
                  disabled={
                    !newTitle.trim() || !newBody.trim() || newRating === 0
                  }
                  onClick={submitReview}
                >
                  Submit Review
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Review Filters & Sort Toolbar */}
      <div className="flex flex-col gap-3 @lg:flex-row @lg:items-center @lg:justify-between">
        {/* Filter chips */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={
              selectedRating === null && !withPhotosOnly && !verifiedOnly
                ? "default"
                : "outline"
            }
            className="h-8 cursor-pointer rounded-full text-xs"
            onClick={resetFilters}
          >
            All Ratings
          </Button>
          <Button
            type="button"
            size="sm"
            variant={selectedRating === 5 ? "default" : "outline"}
            className="h-8 cursor-pointer gap-1 rounded-full text-xs"
            onClick={() => toggleRatingFilter(5)}
          >
            <Star
              className={cn(
                "size-3",
                selectedRating === 5
                  ? "fill-current"
                  : "fill-amber-400 text-amber-400",
              )}
            />
            5 Stars
          </Button>
          <Button
            type="button"
            size="sm"
            variant={withPhotosOnly ? "default" : "outline"}
            className="h-8 cursor-pointer gap-1.5 rounded-full text-xs"
            onClick={() => setWithPhotosOnly(!withPhotosOnly)}
          >
            <ImageIcon className="size-3.5" />
            With Photos
          </Button>
          <Button
            type="button"
            size="sm"
            variant={verifiedOnly ? "default" : "outline"}
            className="h-8 cursor-pointer gap-1.5 rounded-full text-xs"
            onClick={() => setVerifiedOnly(!verifiedOnly)}
          >
            <CheckCircle2 className="size-3.5" />
            Verified Only
          </Button>
        </div>

        {/* Sort Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Sort by:
          </span>
          <Select
            value={sortBy}
            onValueChange={(val) =>
              setSortBy(val as "recent" | "highest" | "lowest" | "helpful")
            }
          >
            <SelectTrigger size="sm" className="h-8 w-36 text-xs">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="recent">Most Recent</SelectItem>
              <SelectItem value="highest">Highest Rated</SelectItem>
              <SelectItem value="lowest">Lowest Rated</SelectItem>
              <SelectItem value="helpful">Most Helpful</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filteredReviews.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-10 text-center">
            <p className="text-sm font-medium text-foreground">
              No reviews match the selected filters
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Try clearing your filters to view all customer feedback
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4 h-8 cursor-pointer text-xs"
              onClick={resetFilters}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          filteredReviews.map((rev) => (
            <Card key={rev.id} className="border-border bg-card p-5 shadow-xs">
              <div className="space-y-3.5">
                {/* Header Row */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-10 border border-border">
                      {rev.avatar && (
                        <AvatarImage src={rev.avatar} alt={rev.author} />
                      )}
                      <AvatarFallback className="text-xs font-medium">
                        {rev.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {rev.author}
                        </span>
                        {rev.verified && (
                          <Badge
                            variant="secondary"
                            className="h-5 gap-1 px-1.5 text-[11px] font-normal text-muted-foreground"
                          >
                            <CheckCircle2 className="size-3 text-emerald-600 dark:text-emerald-400" />
                            Verified Buyer
                          </Badge>
                        )}
                      </div>
                      <time className="text-xs text-muted-foreground">
                        {rev.date}
                      </time>
                    </div>
                  </div>
                  <Rating value={rev.rating} readonly size="small" />
                </div>

                {/* Review Content */}
                <div className="space-y-1.5">
                  <h5 className="text-sm font-semibold text-foreground @lg:text-base">
                    {rev.title}
                  </h5>
                  <p className="text-xs leading-relaxed text-muted-foreground @lg:text-sm">
                    {rev.body}
                  </p>
                </div>

                {/* Product Variant */}
                {rev.variant && (
                  <div className="inline-flex items-center gap-1.5 rounded-md bg-muted/60 px-2.5 py-1 text-xs font-medium text-muted-foreground">
                    <span>{rev.variant}</span>
                  </div>
                )}

                {/* Attached Photos */}
                {rev.photos && rev.photos.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-0.5">
                    {rev.photos.map((photoUrl, pIdx) => (
                      <button
                        key={pIdx}
                        type="button"
                        className="group relative size-16 cursor-pointer overflow-hidden rounded-lg border border-border bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none @lg:size-20"
                        aria-label={`Review photo ${pIdx + 1} by ${rev.author}`}
                        onClick={() => setActivePhotoUrl(photoUrl)}
                      >
                        <img
                          src={photoUrl}
                          alt={`Review photo ${pIdx + 1} by ${rev.author}`}
                          className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {/* Helpful Action Button */}
                <div className="flex items-center justify-between border-t border-border pt-3">
                  <p className="text-xs text-muted-foreground">
                    Was this review helpful?
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className={cn(
                      "h-8 cursor-pointer gap-1.5 text-xs",
                      rev.isHelpful &&
                        "border-primary/40 bg-primary/10 font-medium text-primary",
                    )}
                    onClick={() => toggleHelpful(rev.id)}
                  >
                    <ThumbsUp
                      className={cn("size-3.5", rev.isHelpful && "fill-primary")}
                    />
                    Helpful ({rev.helpfulCount})
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Pagination / Load More */}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-border pt-5 @md:flex-row">
        <p className="text-xs text-muted-foreground">
          Showing 1-{filteredReviews.length} of 342 reviews
        </p>
        {!hasLoadedMore && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 cursor-pointer px-4 text-xs font-medium"
            onClick={loadMore}
          >
            Load More Reviews
          </Button>
        )}
      </div>

      {/* Photo Modal / Lightbox — scoped inside container */}
      {activePhotoUrl && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Customer review photo preview"
          className="absolute inset-0 z-50 flex items-start justify-center rounded-xl bg-black/75 p-4 pt-12 backdrop-blur-xs"
          onClick={() => setActivePhotoUrl(null)}
        >
          <div
            className="sticky top-6 max-w-lg overflow-hidden rounded-xl border border-border bg-card p-3 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activePhotoUrl}
              alt="Customer review photo preview"
              className="max-h-[420px] w-full rounded-lg object-contain bg-muted"
            />
            <div className="flex items-center justify-between p-2 pt-3">
              <span className="text-xs text-muted-foreground">
                Customer Review Photo
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 cursor-pointer text-xs"
                onClick={() => setActivePhotoUrl(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
