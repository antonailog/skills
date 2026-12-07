// 来源：https://beamline.io/components/rating（https://beamline.io/registry/rating.json） · 许可证：MIT（dprvda/beamline）
// 移植：将 @radix-ui/react-radio-group 与 @radix-ui/react-label 替换为统一包 radix-ui；内联精简 Beamline Prism 令牌与本地 i18n/motion runtime，去掉 CSS Modules composes，所有全局类与 keyframes 加 beamline-rating-scale- 前缀。
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import "./prism-scope.css";
import { Rating } from "./rating";

const TABS = [
  { key: "scale", label: "0–10 推荐刻度" },
  { key: "stars", label: "半星 + 语义词" },
  { key: "readonly", label: "只读与未评态" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const STAR_WORDS = ["Terrible", "Poor", "Okay", "Good", "Excellent"];

export default function BeamlineRatingScaleDemo() {
  const [tab, setTab] = useState<TabKey>("scale");
  const [nps, setNps] = useState<number | null>(8);
  const [scaleError, setScaleError] = useState(false);
  const [narrowPreview, setNarrowPreview] = useState(false);

  const [starScore, setStarScore] = useState<number | null>(3.5);
  const [starSize, setStarSize] = useState<"sm" | "md" | "lg">("md");
  const [starError, setStarError] = useState(false);

  return (
    <div className="beamline-rating-scale-scope flex w-full max-w-xl flex-col items-center gap-4">
      <VariantTabs items={TABS} value={tab} onChange={setTab} />

      <div className="w-full rounded-2xl border border-border bg-card p-5 shadow-xs">
        {tab === "scale" && (
          <div className="space-y-4">
            <div className={narrowPreview ? "mx-auto max-w-[300px]" : "w-full"}>
              <Rating
                mode="scale"
                label="How likely are you to recommend Beamline to a colleague?"
                required
                value={nps}
                onValueChange={(v) => {
                  setNps(v);
                  if (v !== null) setScaleError(false);
                }}
                description="0 means not likely at all, 10 means extremely likely."
                error={scaleError ? "Select a score from 0 to 10 before continuing." : undefined}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs text-muted-foreground">
              <span>
                Score: <strong className="text-foreground tabular-nums">{nps ?? "None"}</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setNarrowPreview((v) => !v)}
                  className="cursor-pointer rounded-md border border-border px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                >
                  {narrowPreview ? "恢复宽屏 (11 列)" : "窄容器折行 (6 列)"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!scaleError) {
                      setNps(null);
                      setScaleError(true);
                    } else {
                      setScaleError(false);
                    }
                  }}
                  className="cursor-pointer rounded-md border border-border px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                >
                  {scaleError ? "清除校验错" : "触发校验错"}
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === "stars" && (
          <div className="space-y-4">
            <Rating
              mode="stars"
              allowHalf
              required
              size={starSize}
              label="How helpful was this answer?"
              labels={STAR_WORDS}
              value={starScore}
              onValueChange={(v) => {
                setStarScore(v);
                if (v !== null) setStarError(false);
              }}
              description="Click the same star again to clear. Supports half-stars and arrow keys."
              error={starError ? "Please pick a rating before submitting." : undefined}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <span>Size:</span>
                {(["sm", "md", "lg"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStarSize(s)}
                    className={`cursor-pointer rounded-md px-2 py-0.5 text-xs font-medium transition-colors ${
                      starSize === s
                        ? "bg-foreground text-background"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!starError) {
                    setStarScore(null);
                    setStarError(true);
                  } else {
                    setStarError(false);
                  }
                }}
                className="cursor-pointer rounded-md border border-border px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
              >
                {starError ? "清除报错" : "触发报错"}
              </button>
            </div>
          </div>
        )}

        {tab === "readonly" && (
          <div className="space-y-5">
            <Rating
              mode="stars"
              readOnly
              value={4.3}
              count={128}
              label="Average customer rating"
              description="Fractional clip-path fill to the tenth with sample count."
            />
            <div className="border-t border-border/60 pt-4">
              <Rating
                mode="stars"
                readOnly
                value={null}
                label="New release feedback"
                description="Unrated read-only state renders a hatched track."
              />
            </div>
            <div className="border-t border-border/60 pt-4">
              <Rating
                mode="stars"
                disabled
                defaultValue={3}
                labels={STAR_WORDS}
                label="Locked rating (disabled)"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
