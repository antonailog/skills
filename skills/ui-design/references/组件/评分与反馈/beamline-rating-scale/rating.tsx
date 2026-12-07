import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
} from "react";
import { RadioGroup as RadixRadioGroup } from "radix-ui";
import { cn } from "@/lib/utils";
import { FieldMessage } from "./field";
import { Label } from "./label";
import { TextMorph } from "./text-morph";
import { useControllable } from "./hooks";
import {
  createFormatters,
  FALLBACK_LOCALE,
  numberFormatter,
  ratingEnglish,
  useLocale,
  useMessages,
} from "./runtime";
import styles from "./rating.module.css";

export type RatingClassNames = Partial<
  Record<"root" | "label" | "track" | "star" | "word" | "summary" | "cell" | "ends", string>
>;

export interface RatingProps {
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  mode?: "stars" | "scale";
  max?: number;
  min?: number;
  allowHalf?: boolean;
  labels?: string[];
  ends?: [string, string];
  readOnly?: boolean;
  count?: number;
  clearable?: boolean;
  label: string;
  showLabel?: boolean;
  description?: string;
  error?: string;
  required?: boolean;
  name?: string;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
  classNames?: RatingClassNames;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

const STAR =
  "M12 2.6l2.75 5.82 6.37.79-4.7 4.37 1.23 6.3L12 16.77 6.35 19.88l1.23-6.3-4.7-4.37 6.37-.79L12 2.6z";
const one = (v: number, locale = FALLBACK_LOCALE) =>
  createFormatters(locale).number(v, { maximumFractionDigits: 1 });

export function Rating({
  value,
  defaultValue = null,
  onValueChange,
  mode = "stars",
  max: maxProp,
  min = 0,
  allowHalf,
  labels,
  ends: endsInput,
  readOnly,
  count,
  clearable = true,
  label,
  showLabel = true,
  description,
  error,
  required,
  name,
  disabled,
  size = "md",
  className,
  classNames,
  style,
  ref,
}: RatingProps) {
  const i18n = useMessages(ratingEnglish);
  const ends: [string, string] =
    endsInput === undefined ? [i18n("notLikely"), i18n("veryLikely")] : endsInput;

  const locale = useLocale();
  const variant = mode;
  const hideLabel = !showLabel;
  const max = maxProp ?? (variant === "scale" ? 10 : 5);
  const [score, setScore] = useControllable<number | null>(
    value,
    defaultValue,
    onValueChange,
  );
  const [hover, setHover] = useState<number | null>(null);
  const [lit, setLit] = useState<{ from: number; to: number; at: number } | null>(
    null,
  );
  const track = useRef<HTMLDivElement>(null);
  const uid = useId();
  const labelId = `${uid}-label`;
  const messageId = error || description ? `${uid}-message` : undefined;
  const step = allowHalf ? 0.5 : 1;

  const set = (v: number | null) => {
    const next =
      v === null
        ? null
        : Math.max(variant === "scale" ? min : 0, Math.min(max, v));
    if (next !== null && score !== null && next > score) {
      setLit({ from: score, to: next, at: Date.now() });
    } else if (next !== null && score === null) {
      setLit({ from: 0, to: next, at: Date.now() });
    } else {
      setLit(null);
    }
    setScore(next);
  };

  const word = (v: number | null) =>
    v === null || !labels?.length
      ? null
      : labels[Math.max(0, Math.ceil(v) - 1)];

  const field = (control: ReactNode, wordNode?: ReactNode) => (
    <div
      ref={ref}
      data-slot="rating"
      data-variant={variant}
      data-size={size}
      data-invalid={error ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      className={cn(styles.root, classNames?.root, className)}
      style={style}
    >
      <Label
        id={labelId}
        required={required}
        className={cn(
          "beamline-rating-scale-text-label",
          hideLabel && "sr-only",
          classNames?.label,
        )}
        data-slot="rating-label"
      >
        {label}
      </Label>
      <div className={styles.row}>
        {control}
        {wordNode}
      </div>
      <FieldMessage
        error={error}
        description={description}
        errorId={error ? messageId : undefined}
        descriptionId={!error && description ? messageId : undefined}
        slot="rating"
      />
      {name && <input type="hidden" name={name} value={score ?? ""} />}
    </div>
  );

  if (variant === "scale") {
    const options = Array.from({ length: max - min + 1 }, (_, i) => min + i);
    return field(
      <div className={styles.scale}>
        <RadixRadioGroup.Root
          aria-labelledby={labelId}
          aria-describedby={messageId}
          aria-invalid={error ? true : undefined}
          aria-required={required || undefined}
          orientation="horizontal"
          disabled={disabled || readOnly}
          value={score === null ? "" : String(score)}
          onValueChange={(v) => set(Number(v))}
          className={cn(styles.cells, classNames?.track)}
          data-slot="rating-scale"
          style={{ "--_n": options.length } as CSSProperties}
        >
          {options.map((n) => (
            <RadixRadioGroup.Item
              key={n}
              value={String(n)}
              aria-label={`${n}${n === min ? `, ${ends[0]}` : n === max ? `, ${ends[1]}` : ""}`}
              data-slot="rating-cell"
              className={cn(
                styles.cell,
                score === n
                  ? "beamline-rating-scale-m-solid"
                  : "beamline-rating-scale-m-control",
                "beamline-rating-scale-ix",
                classNames?.cell,
              )}
            >
              {n}
            </RadixRadioGroup.Item>
          ))}
        </RadixRadioGroup.Root>
        <div
          className={cn(styles.ends, classNames?.ends)}
          aria-hidden
          data-slot="rating-ends"
        >
          <span>{ends[0]}</span>
          <span>{ends[1]}</span>
        </div>
      </div>,
    );
  }

  const shown = hover ?? score;
  const unrated = readOnly && score === null;
  const at = (e: ReactPointerEvent<HTMLElement>) => {
    const el = track.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const rtl = getComputedStyle(el).direction === "rtl";
    const x = (rtl ? r.right - e.clientX : e.clientX - r.left) / r.width;
    const raw = Math.max(0, Math.min(1, x)) * max;
    return Math.max(step, Math.ceil(raw / step) * step);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const now = score ?? 0;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const keys: Record<string, () => void> = {
      [rtl ? "ArrowLeft" : "ArrowRight"]: () => set(now + step),
      ArrowUp: () => set(now + step),
      [rtl ? "ArrowRight" : "ArrowLeft"]: () =>
        set(now - step > 0 ? now - step : null),
      ArrowDown: () => set(now - step > 0 ? now - step : null),
      Home: () => set(null),
      End: () => set(max),
      Backspace: () => set(null),
      Delete: () => set(null),
    };
    const run =
      keys[e.key] ??
      (/^[1-9]$/.test(e.key) && Number(e.key) <= max
        ? () => set(Number(e.key))
        : undefined);
    if (run) {
      e.preventDefault();
      run();
    }
  };
  const valueText =
    score === null
      ? i18n("noRating")
      : i18n("ofStars", {
          value: one(score, i18n.locale),
          max,
          value2: word(score) ? `, ${word(score)}` : "",
        });

  const stars = Array.from({ length: max }, (_, i) => {
    const fillShare = unrated ? 0 : Math.max(0, Math.min(1, (shown ?? 0) - i));
    const lights = lit && !hover && i + 1 > lit.from && i < lit.to;
    return (
      <span
        key={lights && lit ? `${i}-${lit.at}` : i}
        aria-hidden
        data-slot="rating-star"
        data-fill={fillShare >= 1 ? "full" : fillShare > 0 ? "part" : undefined}
        data-lit={lights ? "" : undefined}
        className={cn(styles.star, classNames?.star)}
        style={
          {
            "--_f": fillShare,
            "--_i": lights && lit ? i - Math.floor(lit.from) : 0,
          } as CSSProperties
        }
      >
        <svg viewBox="0 0 24 24" className={styles.outline}>
          <path d={STAR} />
        </svg>
        <svg viewBox="0 0 24 24" className={styles.fill}>
          <path d={STAR} />
        </svg>
      </span>
    );
  });

  if (readOnly) {
    return field(
      <div
        role="img"
        aria-label={
          unrated
            ? i18n("noRatingsYet", { label })
            : i18n("outOf", {
                label,
                value: one(score as number, i18n.locale),
                max,
                value2:
                  count !== undefined
                    ? i18n("fromRatings", {
                        value: numberFormatter(locale).format(count),
                      })
                    : "",
              })
        }
        data-slot="rating-track"
        data-unrated={unrated ? "" : undefined}
        className={cn(
          styles.track,
          unrated && "beamline-rating-scale-unmeasured",
          classNames?.track,
        )}
      >
        {stars}
      </div>,
      <span
        className={cn(styles.summary, classNames?.summary)}
        data-slot="rating-summary"
        aria-hidden
      >
        {unrated ? (
          i18n("noRatingsYet2")
        ) : (
          <>
            <strong>{one(score as number, i18n.locale)}</strong>
            {count !== undefined && (
              <span>
                {" "}
                {i18n("ratings", { value: numberFormatter(locale).format(count) })}
              </span>
            )}
          </>
        )}
      </span>,
    );
  }

  const w = word(shown);
  return field(
    <div
      ref={track}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-labelledby={labelId}
      aria-describedby={messageId}
      aria-invalid={error ? true : undefined}
      aria-required={required || undefined}
      aria-disabled={disabled || undefined}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={score ?? 0}
      aria-valuetext={valueText}
      data-slot="rating-track"
      data-hover={hover !== null ? "" : undefined}
      className={cn(styles.track, styles.interactive, classNames?.track)}
      onKeyDown={disabled ? undefined : onKey}
      onPointerMove={(e) =>
        !disabled && e.pointerType === "mouse" && setHover(at(e))
      }
      onPointerLeave={() => setHover(null)}
      onClick={(e) => {
        if (disabled) return;
        const v = at(e as unknown as ReactPointerEvent<HTMLElement>);
        setHover(null);
        set(clearable && v === score ? null : v);
      }}
    >
      {stars}
    </div>,
    labels?.length ? (
      <span
        className={cn(styles.word, classNames?.word)}
        data-slot="rating-word"
        data-empty={w ? undefined : ""}
      >
        <TextMorph>{w ?? "\u00a0"}</TextMorph>
      </span>
    ) : undefined,
  );
}
