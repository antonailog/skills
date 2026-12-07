// 自建仿制：参考 https://www.shadcnblocks.com/block/survey2，不是原作代码
// 交互：左右双栏四步满意度回访问卷（默认停在 Question 3 of 4 · 50% 多选胶囊题，贴合原站预览）；支持 Back/Next 流转全部 4 类题型（单选、五星评分、多选胶囊、自由文本）与 100% 完成重做态。

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, Star } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/ui/button";
import { Textarea } from "@/ui/textarea";
import { cn } from "@/lib/utils";

const PACE_OPTIONS = [
  "Too fast — I had to pause often",
  "Just right for my schedule",
  "A bit slow in places",
  "I skipped around at my own pace",
] as const;

const CONFIDENCE_LABELS = [
  "",
  "Still unsure",
  "Getting there",
  "Comfortable",
  "Confident",
  "Ready for a jungle",
] as const;

const LESSON_CHIPS = [
  "Watering",
  "Light and placement",
  "Repotting",
  "Pests",
  "Propagating",
  "Choosing plants",
] as const;

const TOTAL_STEPS = 4;

export default function ShadcnblocksSurveyMultistepDemo() {
  // 默认停在第 3 题（并预填前两题答案），打开即可看到原站招牌 50% 进度条与多选胶囊反黑打勾态，且前后步进均可直接玩
  const [step, setStep] = useState<number>(3);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [completed, setCompleted] = useState(false);

  const [pace, setPace] = useState<string>("Just right for my schedule");
  const [confidence, setConfidence] = useState<number>(4);
  const [hoveredStar, setHoveredStar] = useState<number>(0);
  const [lessons, setLessons] = useState<string[]>(["Watering"]);
  const [note, setNote] = useState<string>("");

  const progressPct = completed ? 100 : Math.round(((step - 1) / TOTAL_STEPS) * 100);

  const toggleLesson = (chip: string) => {
    setLessons((prev) =>
      prev.includes(chip) ? prev.filter((item) => item !== chip) : [...prev, chip],
    );
  };

  const canAdvance =
    step === 1
      ? pace.length > 0
      : step === 2
        ? confidence > 0
        : step === 3
          ? lessons.length > 0
          : true;

  const handleBack = () => {
    if (completed) {
      setCompleted(false);
      setDirection(-1);
      setStep(TOTAL_STEPS);
      return;
    }
    if (step > 1) {
      setDirection(-1);
      setStep((s) => s - 1);
    }
  };

  const handleNext = () => {
    if (!canAdvance) return;
    setDirection(1);
    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1);
    } else {
      setCompleted(true);
    }
  };

  const handleRestart = () => {
    setDirection(-1);
    setCompleted(false);
    setStep(1);
    setPace("");
    setConfidence(0);
    setHoveredStar(0);
    setLessons([]);
    setNote("");
  };

  const displayStar = hoveredStar || confidence;

  return (
    <div className="w-full rounded-2xl border border-border/70 bg-background p-5 sm:p-7">
      <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12 sm:gap-7">
        {/* 左栏：编辑部风问卷导语 */}
        <div className="sm:col-span-5">
          <h3 className="text-[24px] leading-[1.15] font-bold tracking-tight text-foreground">
            Tell us how the course went
          </h3>
          <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
            Four quick questions about Potting Shed. It takes about a minute, and every answer goes
            straight to the people who write the lessons.
          </p>
          <p className="mt-4 text-xs text-muted-foreground/85">
            4 questions · about a minute
          </p>
        </div>

        {/* 右栏：进度条分步卡片 */}
        <div className="sm:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
            {/* 顶部步数与进度条 */}
            <div className="border-b border-border px-5 pt-4 pb-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">
                  {completed ? "All done" : `Question ${step} of ${TOTAL_STEPS}`}
                </span>
                <span className="tabular-nums text-muted-foreground">{progressPct}%</span>
              </div>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="h-full rounded-full bg-primary"
                  initial={false}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ type: "spring", stiffness: 260, damping: 30 }}
                />
              </div>
            </div>

            {/* 题干与选项内容区 */}
            <div className="min-h-[218px] px-5 py-5">
              <AnimatePresence mode="wait" initial={false} custom={direction}>
                {completed ? (
                  <motion.div
                    key="done"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-4"
                  >
                    <div className="inline-flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-4.5" strokeWidth={2.5} />
                    </div>
                    <div>
                      <h4 className="text-[17px] font-semibold tracking-tight text-foreground">
                        Thanks for your feedback
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        Your responses have been sent to the Potting Shed instructors.
                      </p>
                    </div>
                    <div className="space-y-1.5 rounded-xl border border-border bg-muted/35 p-3 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground">Pace</span>
                        <span className="truncate font-medium text-foreground">
                          {pace || "—"}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground">Confidence</span>
                        <span className="font-medium text-foreground">
                          {confidence > 0 ? `${confidence}/5 · ${CONFIDENCE_LABELS[confidence]}` : "—"}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground">Top lessons</span>
                        <span className="truncate font-medium text-foreground">
                          {lessons.length > 0 ? lessons.join(", ") : "—"}
                        </span>
                      </div>
                      {note.trim() && (
                        <div className="border-t border-border/70 pt-1.5 text-muted-foreground">
                          “{note.trim()}”
                        </div>
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key={`step-${step}`}
                    initial={{ opacity: 0, x: direction * 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction * -18 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {step === 1 && (
                      <div>
                        <h4 className="text-[17px] font-semibold tracking-tight text-foreground">
                          How did the pace feel?
                        </h4>
                        <p className="mt-1 text-xs text-muted-foreground">Pick the closest fit</p>
                        <div
                          role="radiogroup"
                          aria-label="Course pace"
                          className="mt-4 space-y-2"
                        >
                          {PACE_OPTIONS.map((opt) => {
                            const selected = pace === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                onClick={() => setPace(opt)}
                                className={cn(
                                  "flex w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors",
                                  selected
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "border-border bg-background text-foreground hover:bg-muted/60",
                                )}
                              >
                                <span>{opt}</span>
                                {selected && <Check className="size-3.5 shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {step === 2 && (
                      <div>
                        <h4 className="text-[17px] font-semibold tracking-tight text-foreground">
                          How confident do you feel now?
                        </h4>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Rate from 1 to 5 stars
                        </p>
                        <div className="mt-6 flex flex-col items-start gap-2.5">
                          <div
                            role="radiogroup"
                            aria-label="Confidence rating"
                            onMouseLeave={() => setHoveredStar(0)}
                            className="flex items-center gap-1.5"
                          >
                            {[1, 2, 3, 4, 5].map((star) => {
                              const filled = star <= displayStar;
                              return (
                                <button
                                  key={star}
                                  type="button"
                                  role="radio"
                                  aria-checked={confidence === star}
                                  aria-label={`${star} stars - ${CONFIDENCE_LABELS[star]}`}
                                  onMouseEnter={() => setHoveredStar(star)}
                                  onClick={() => setConfidence(star)}
                                  className="inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-border bg-background transition-all hover:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                  <Star
                                    className={cn(
                                      "size-5 transition-transform duration-150",
                                      filled
                                        ? "fill-foreground text-foreground"
                                        : "fill-transparent text-muted-foreground",
                                      hoveredStar === star && "scale-110",
                                    )}
                                  />
                                </button>
                              );
                            })}
                          </div>
                          <span className="text-xs font-medium text-muted-foreground">
                            {displayStar > 0
                              ? `${displayStar} of 5 · ${CONFIDENCE_LABELS[displayStar]}`
                              : "Select a star to rate"}
                          </span>
                        </div>
                      </div>
                    )}

                    {step === 3 && (
                      <div>
                        <h4 className="text-[17px] font-semibold tracking-tight text-foreground">
                          Which lessons helped the most?
                        </h4>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Pick as many as you like
                        </p>
                        <div
                          role="group"
                          aria-label="Most helpful lessons"
                          className="mt-4 flex flex-wrap gap-2"
                        >
                          {LESSON_CHIPS.map((chip) => {
                            const selected = lessons.includes(chip);
                            return (
                              <button
                                key={chip}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => toggleLesson(chip)}
                                className={cn(
                                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all",
                                  selected
                                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                                    : "border-border bg-background text-foreground hover:bg-muted/60",
                                )}
                              >
                                {selected && <Check className="size-3.5" strokeWidth={2.4} />}
                                <span>{chip}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {step === 4 && (
                      <div>
                        <h4 className="text-[17px] font-semibold tracking-tight text-foreground">
                          Anything we should add next?
                        </h4>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Optional — share a thought or finish right away
                        </p>
                        <div className="mt-4 space-y-1.5">
                          <Textarea
                            rows={4}
                            maxLength={280}
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="More tips on low-light corners, repotting schedule..."
                            className="resize-none text-xs"
                          />
                          <div className="text-right text-[11px] tabular-nums text-muted-foreground">
                            {note.length}/280
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 底栏导航 */}
            <div className="flex items-center justify-between border-t border-border px-5 py-3">
              {completed ? (
                <>
                  <Button type="button" variant="ghost" size="sm" onClick={handleBack}>
                    <ArrowLeft className="size-3.5" />
                    Back
                  </Button>
                  <Button type="button" size="sm" onClick={handleRestart}>
                    <RotateCcw className="size-3.5" />
                    Take it again
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={step === 1}
                    onClick={handleBack}
                    className={cn(step === 1 && "invisible")}
                  >
                    <ArrowLeft className="size-3.5" />
                    Back
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={!canAdvance}
                    onClick={handleNext}
                  >
                    {step === TOTAL_STEPS ? "Finish" : "Next"}
                    <ArrowRight className="size-3.5" />
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
