// 来源: https://reui.io/docs/components/base/rating | 许可证: MIT (keenthemes/reui, Copyright (c) 2025 Keenthemes Inc)
// 移植说明: 将 ReUI 文档内部的 IconPlaceholder 替换为等价的 lucide-react Star，补轻量 Card 容器，并可选开启 allowHalf 以在半星示例 c-rating-7 中支持半星悬停与定分；完整保留 c-rating-9 评论表单与 CVA 三档尺寸

import { useState, type ComponentProps } from "react";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Label } from "@/ui/label";
import { Textarea } from "@/ui/textarea";
import { Rating } from "./rating";

const VARIANTS = [
  { key: "review-form", label: "评论表单 (c-rating-9)" },
  { key: "half-star", label: "半星交互 (c-rating-7)" },
  { key: "sizes", label: "尺寸与只读小数" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "flex flex-col gap-6 rounded-xl border bg-card py-6 text-card-foreground shadow-xs",
        className,
      )}
      {...props}
    />
  );
}

function CardContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("px-6", className)} {...props} />;
}

export default function ReuiHalfStarRatingDemo() {
  const [variant, setVariant] = useState<VariantKey>("review-form");

  // c-rating-9 state
  const [formRating, setFormRating] = useState(0);
  const [review, setReview] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // c-rating-7 state
  const [halfRating, setHalfRating] = useState(3.5);

  const handleResetForm = () => {
    setFormRating(0);
    setReview("");
    setSubmitted(false);
  };

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "review-form" && (
        <Card className="mx-auto w-full max-w-xs">
          <CardContent className="space-y-5">
            {submitted ? (
              <div className="flex flex-col items-center gap-3 py-4 text-center">
                <CheckCircle2 className="size-8 text-emerald-500" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold">Review Submitted</p>
                  <p className="text-xs text-muted-foreground">
                    Rated {formRating.toFixed(1)} / 5
                    {review.trim() ? ` · "${review.trim()}"` : ""}
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={handleResetForm}>
                  Write another
                </Button>
              </div>
            ) : (
              <>
                <div className="flex flex-col items-center gap-3">
                  <h3 className="text-sm font-semibold">Write a Review</h3>
                  <Rating
                    rating={formRating}
                    onRatingChange={setFormRating}
                    editable
                  />
                  {formRating > 0 && (
                    <p className="text-xs text-muted-foreground">
                      {formRating <= 2
                        ? "We're sorry to hear that"
                        : formRating <= 3
                          ? "Thanks for your feedback"
                          : "Glad you enjoyed it!"}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reui-review-text" className="text-sm">
                    Your review
                  </Label>
                  <Textarea
                    id="reui-review-text"
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    placeholder="Tell us what you think..."
                    rows={3}
                  />
                </div>

                <Button
                  disabled={formRating === 0}
                  size="sm"
                  className="w-full"
                  onClick={() => setSubmitted(true)}
                >
                  Submit Review
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {variant === "half-star" && (
        <Card className="mx-auto w-full max-w-xs">
          <CardContent className="flex flex-col items-center gap-4">
            <Rating
              rating={halfRating}
              onRatingChange={setHalfRating}
              editable
              allowHalf
              size="lg"
            />
            <p className="text-sm text-muted-foreground">
              Your rating:{" "}
              <span className="font-semibold text-foreground tabular-nums">
                {halfRating.toFixed(1)}
              </span>{" "}
              / 5
            </p>
          </CardContent>
        </Card>
      )}

      {variant === "sizes" && (
        <Card className="mx-auto w-full max-w-xs">
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Small (sm)</span>
              <Rating rating={4.7} size="sm" showValue />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Default</span>
              <Rating rating={3.5} size="default" showValue />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Large (lg)</span>
              <Rating rating={2.3} size="lg" showValue />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
