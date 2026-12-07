// 自建仿制：参考 https://www.shadcn-ui-blocks.com/blocks/marketing-pro/content-sections/prose-with-margin-notes，不是原作代码
// 实现说明：参照原站预览效果与截图还原 Tufte 印刷书籍式「正文 + 右侧编号旁注」双栏排版；提供「宽屏双栏 / 窄屏折叠」视口切换以在 1500×560 迷你框内演示响应式折行，并补充克制的上标与旁注悬停/点击联动高亮。

import * as React from "react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";

interface AnnotatedParagraph {
  id: number;
  before: string;
  after: string;
  note: string;
}

const ESSAY_TITLE = "Everything we learned repricing 412 times";
const ESSAY_LEAD =
  "The essay version of three years of experiments, with the caveats kept in the margin where they belong.";

const PARAGRAPHS: AnnotatedParagraph[] = [
  {
    id: 1,
    before:
      "Over three years we ran 412 pricing experiments across the customer base",
    after:
      ", and most of them told us nothing. The useful ones shared a property we did not expect: they changed the packaging, not the number. Moving a feature between tiers taught us more in a month than a year of moving decimal points.",
    note: "412 is the count that reached significance. We started closer to 700, and the failures are in the appendix.",
  },
  {
    id: 2,
    before:
      "Price changes under ten percent were invisible to buyers in every cohort we measured",
    after:
      ". Conversion held, revenue moved by exactly the size of the change, and support tickets stayed flat. Below that threshold, pricing is a finance decision wearing a marketing costume.",
    note: "Cohorts were split by company size and signup channel. The threshold held in all six, from solo founders to mid market.",
  },
  {
    id: 3,
    before:
      "The chart everyone asks for, price against conversion, turned out to be the least interesting one we own",
    after:
      ". The one that changed our roadmap plots price against the second year renewal rate, because the customers who negotiated hardest at signup renewed the most reliably twelve months later.",
    note: "Renewal data covers the 2023 and 2024 signup classes only. Earlier cohorts predate the current tiers.",
  },
];

const VIEWPORT_MODES = [
  { key: "desktop", label: "宽屏双栏" },
  { key: "mobile", label: "窄屏折叠" },
] as const;

type ViewportMode = (typeof VIEWPORT_MODES)[number]["key"];

export default function SuibProseMarginNotesDemo() {
  const [viewport, setViewport] = React.useState<ViewportMode>("desktop");
  const [hoveredNote, setHoveredNote] = React.useState<number | null>(null);
  const [pinnedNote, setPinnedNote] = React.useState<number | null>(null);

  const activeNote = pinnedNote ?? hoveredNote;
  const isMobile = viewport === "mobile";

  const handleTogglePin = (id: number) => {
    setPinnedNote((prev) => (prev === id ? null : id));
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VIEWPORT_MODES}
          value={viewport}
          onChange={(next) => {
            setViewport(next);
            setPinnedNote(null);
            setHoveredNote(null);
          }}
        />
        <span className="text-xs text-muted-foreground">
          悬停或点击上标编号可联动高亮对应旁注
        </span>
      </div>

      <div
        className={cn(
          "relative h-[560px] w-full overflow-hidden rounded-xl border bg-background",
          isMobile && "bg-muted/35",
        )}
      >
        <div className="h-full overflow-y-auto">
          <div
            className={cn(
              "mx-auto min-h-full bg-background transition-[max-width] duration-200",
              isMobile
                ? "max-w-[390px] border-x border-border/70 px-6 py-10 shadow-xs"
                : "w-full px-8 py-12 sm:px-14 lg:px-20 lg:py-14",
            )}
          >
            <article className={cn("mx-auto", isMobile ? "max-w-none" : "max-w-[920px]")}>
              <header className={cn(isMobile ? "max-w-none" : "max-w-[680px]")}>
                <h1
                  className={cn(
                    "font-semibold tracking-tight text-foreground",
                    isMobile
                      ? "text-[28px] leading-[1.18]"
                      : "text-3xl leading-[1.15] sm:text-[34px]",
                  )}
                >
                  {ESSAY_TITLE}
                </h1>
                <p
                  className={cn(
                    "mt-3.5 text-muted-foreground",
                    isMobile
                      ? "text-[16px] leading-[1.6]"
                      : "max-w-[590px] text-[17px] leading-[1.6] sm:text-[18px]",
                  )}
                >
                  {ESSAY_LEAD}
                </p>
              </header>

              <div
                className={cn(
                  isMobile ? "mt-10 space-y-9" : "mt-12 space-y-11 lg:mt-14",
                )}
              >
                {PARAGRAPHS.map((item) => {
                  const isActive = activeNote === item.id;
                  const isPinned = pinnedNote === item.id;
                  const isDimmed = activeNote !== null && !isActive;

                  return (
                    <section
                      key={item.id}
                      aria-labelledby={`suib-prose-note-ref-${item.id}`}
                      className={cn(
                        "grid items-start",
                        isMobile
                          ? "grid-cols-1 gap-4"
                          : "grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_220px] md:gap-12 lg:grid-cols-[minmax(0,585px)_230px] lg:justify-between lg:gap-16",
                      )}
                    >
                      <p
                        className={cn(
                          "text-[15.5px] leading-[1.75] text-muted-foreground transition-opacity duration-150",
                          isDimmed && "opacity-65",
                        )}
                      >
                        {item.before}
                        {"\u2060"}
                        <sup className="align-super leading-none">
                          <button
                            id={`suib-prose-note-ref-${item.id}`}
                            type="button"
                            aria-pressed={isPinned}
                            aria-describedby={`suib-prose-note-body-${item.id}`}
                            onMouseEnter={() => setHoveredNote(item.id)}
                            onMouseLeave={() => setHoveredNote(null)}
                            onFocus={() => setHoveredNote(item.id)}
                            onBlur={() => setHoveredNote(null)}
                            onClick={() => handleTogglePin(item.id)}
                            className={cn(
                              "ml-0.5 inline-flex cursor-pointer items-center justify-center rounded px-0.5 text-[11px] font-semibold text-foreground tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
                              isActive
                                ? "bg-foreground text-background"
                                : "hover:bg-muted",
                            )}
                          >
                            {item.id}
                          </button>
                        </sup>
                        {"\u2060"}
                        {item.after}
                      </p>

                      <aside
                        id={`suib-prose-note-body-${item.id}`}
                        aria-label={`Margin note ${item.id}`}
                        onMouseEnter={() => setHoveredNote(item.id)}
                        onMouseLeave={() => setHoveredNote(null)}
                        onClick={() => handleTogglePin(item.id)}
                        className={cn(
                          "cursor-pointer rounded-r-md border-l py-1 pr-3 pl-4 transition-colors duration-150",
                          isActive
                            ? "border-foreground/75 bg-muted/45"
                            : "border-border/80 hover:border-foreground/35",
                          isDimmed && "opacity-60",
                        )}
                      >
                        <div className="text-xs leading-none font-semibold text-foreground tabular-nums">
                          {item.id}
                        </div>
                        <p
                          className={cn(
                            "mt-2 text-[13px] leading-[1.6] transition-colors duration-150",
                            isActive
                              ? "text-foreground/90"
                              : "text-muted-foreground",
                          )}
                        >
                          {item.note}
                        </p>
                      </aside>
                    </section>
                  );
                })}
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
