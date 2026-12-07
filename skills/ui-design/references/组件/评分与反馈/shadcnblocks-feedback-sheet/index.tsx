// 自建仿制：参考 https://www.shadcnblocks.com/block/feedback1，不是原作代码
// 交互：卡片框内右侧滑出 Feedback 抽屉（避免全局 Radix Dialog 抢 Esc），支持 1–5 星评分、按低分/高分条件分支展开不同引导文案与带边框主题复选列表、400 字计数备注框及提交回执。

import { useState } from "react";
import { CheckCircle2, RotateCcw, Star, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/ui/button";
import { Checkbox } from "@/ui/checkbox";
import { cn } from "@/lib/utils";

const RATING_TEXT: Record<number, string> = {
  1: "Very poor",
  2: "Poor",
  3: "Fair",
  4: "Good",
  5: "Excellent!",
};

const LOW_SCORE_TOPICS = [
  "Website Experience",
  "Recent Order",
  "In-store Experience",
  "Customer Experience",
  "Other",
] as const;

const HIGH_SCORE_TOPICS = [
  "Easy Navigation",
  "Fast Checkout",
  "Product Quality",
  "Helpful Support",
  "Other",
] as const;

const MAX_CHARS = 400;

export default function ShadcnblocksFeedbackSheetDemo() {
  const [open, setOpen] = useState(true);
  // 默认选中 2 星 Poor，直接呈现原站核心「低分条件分支追因」状态
  const [rating, setRating] = useState<number>(2);
  const [hovered, setHovered] = useState<number>(0);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const displayStar = hovered || rating;
  const isLowScore = rating > 0 && rating <= 3;
  const activeTopics = isLowScore ? LOW_SCORE_TOPICS : HIGH_SCORE_TOPICS;

  const handleSelectRating = (next: number) => {
    const prevWasLow = rating > 0 && rating <= 3;
    const nextIsLow = next <= 3;
    if (rating === next) {
      setRating(0);
      setSelectedTopics([]);
      return;
    }
    setRating(next);
    if (prevWasLow !== nextIsLow) {
      setSelectedTopics([]);
    }
  };

  const toggleTopic = (topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((item) => item !== topic) : [...prev, topic],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    setRating(0);
    setHovered(0);
    setSelectedTopics([]);
    setMessage("");
    setSubmitted(false);
  };

  return (
    <div className="relative h-[660px] w-full overflow-hidden rounded-xl border border-border bg-muted/35">
      {/* 模拟宿主页面背景与触发按钮（抽屉打开时淡出，保持左侧遮罩干净） */}
      <div
        className={cn(
          "flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center transition-opacity duration-150",
          open ? "pointer-events-none opacity-0" : "opacity-100",
        )}
      >
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">Storefront Preview</p>
          <p className="text-xs text-muted-foreground">
            Click below to open the slide-over feedback sheet
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setOpen(true);
          }}
        >
          Give Feedback
        </Button>
      </div>

      {/* 框内侧滑抽屉 + 遮罩 */}
      <AnimatePresence>
        {open && (
          <div className="absolute inset-0 z-20 flex justify-end">
            {/* 半透明背景遮罩 */}
            <motion.button
              type="button"
              aria-label="Close feedback sheet"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 cursor-default bg-black/15 backdrop-blur-[1px]"
            />

            {/* 右侧抽屉面板 */}
            <motion.aside
              role="region"
              aria-label="Feedback"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 36 }}
              className="relative z-10 flex h-full w-[min(400px,94%)] flex-col border-l border-border bg-background shadow-2xl"
            >
              {/* 抽屉顶栏 */}
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <h3 className="text-[17px] font-semibold tracking-tight text-foreground">
                  Feedback
                </h3>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setOpen(false)}
                  className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md bg-muted/60 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>

              {/* 抽屉内容滚动区 */}
              <div className="flex-1 overflow-y-auto p-4">
                {submitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center rounded-xl border border-border bg-card px-5 py-10 text-center"
                  >
                    <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="size-6" />
                    </div>
                    <h4 className="text-base font-semibold text-foreground">
                      Thank you for your feedback!
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      We recorded your {rating}-star rating ({RATING_TEXT[rating]})
                      {selectedTopics.length > 0
                        ? ` regarding ${selectedTopics.join(", ")}.`
                        : "."}
                    </p>
                    {message.trim() && (
                      <div className="mt-4 w-full rounded-lg border border-border bg-muted/40 px-3 py-2 text-left text-xs text-muted-foreground">
                        “{message.trim()}”
                      </div>
                    )}
                    <div className="mt-6 flex w-full gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="flex-1"
                        onClick={handleReset}
                      >
                        <RotateCcw className="size-3.5" />
                        Send another
                      </Button>
                      <Button
                        type="button"
                        className="flex-1"
                        onClick={() => setOpen(false)}
                      >
                        Done
                      </Button>
                    </div>
                  </motion.div>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    className="rounded-xl border border-border bg-card p-4"
                  >
                    <h4 className="mx-auto max-w-[260px] text-center text-[16px] leading-snug font-semibold tracking-tight text-foreground">
                      Your opinion counts! Help us make our website better.
                    </h4>

                    {/* 五星评分区 */}
                    <div className="mt-3 flex flex-col items-center">
                      <div
                        role="radiogroup"
                        aria-label="Website rating"
                        onMouseLeave={() => setHovered(0)}
                        className="flex items-center gap-0.5"
                      >
                        {[1, 2, 3, 4, 5].map((star) => {
                          const filled = star <= displayStar;
                          const isSelected = rating === star;
                          return (
                            <button
                              key={star}
                              type="button"
                              role="radio"
                              aria-checked={isSelected}
                              aria-label={`Rate ${star} out of 5: ${RATING_TEXT[star]}`}
                              onMouseEnter={() => setHovered(star)}
                              onClick={() => handleSelectRating(star)}
                              className={cn(
                                "inline-flex size-8 cursor-pointer items-center justify-center rounded-md transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                isSelected && "ring-2 ring-foreground/30",
                              )}
                            >
                              <Star
                                className={cn(
                                  "size-5 transition-transform duration-150",
                                  filled
                                    ? "fill-foreground text-foreground"
                                    : "fill-transparent text-foreground",
                                  hovered === star && "scale-110",
                                )}
                                strokeWidth={1.8}
                              />
                            </button>
                          );
                        })}
                      </div>

                      <p className="mt-1.5 text-xs text-muted-foreground">
                        {displayStar > 0
                          ? RATING_TEXT[displayStar]
                          : "(1 = Very poor, 5 = Excellent!)"}
                      </p>
                    </div>

                    {/* 条件分支：选中星级后展开对应主题复选列表 */}
                    <AnimatePresence initial={false}>
                      {rating > 0 && (
                        <motion.div
                          key={isLowScore ? "low-branch" : "high-branch"}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="mt-3.5 space-y-2">
                            <p className="text-[13px] leading-snug font-normal text-foreground">
                              {isLowScore
                                ? "Sorry to hear that. Could you tell us what went wrong?"
                                : "Glad to hear that! What stood out the most?"}
                            </p>

                            <div className="space-y-1.5">
                              {activeTopics.map((topic) => {
                                const checked = selectedTopics.includes(topic);
                                return (
                                  <label
                                    key={topic}
                                    className={cn(
                                      "flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-[13px] font-medium transition-colors select-none",
                                      checked
                                        ? "border-foreground/50 bg-muted/50 text-foreground"
                                        : "border-border bg-background text-foreground hover:bg-muted/35",
                                    )}
                                  >
                                    <Checkbox
                                      checked={checked}
                                      onCheckedChange={() => toggleTopic(topic)}
                                    />
                                    <span>{topic}</span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* 自由补充意见 + 0/400 字数统计 */}
                    <div className="mt-4 space-y-1.5">
                      <label
                        htmlFor="shadcnblocks-feedback-message"
                        className="block text-[13px] font-semibold text-foreground"
                      >
                        Tell us more
                      </label>
                      <div className="rounded-lg border border-input bg-background transition-colors focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30">
                        <textarea
                          id="shadcnblocks-feedback-message"
                          rows={2}
                          maxLength={MAX_CHARS}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Enter your message"
                          className="block w-full resize-none bg-transparent px-3 pt-2 pb-0.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
                        />
                        <div className="px-3 pb-1.5 text-xs tabular-nums text-muted-foreground">
                          {message.length}/{MAX_CHARS}
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        Tell us more about your experience. This will be used to help us improve our
                        services.
                      </p>
                    </div>

                    {/* 提交底栏 */}
                    <div className="mt-4 flex items-center gap-2">
                      <Button type="submit" className="w-full" disabled={rating === 0}>
                        Submit Feedback
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
