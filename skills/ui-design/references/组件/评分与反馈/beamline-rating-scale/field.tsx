import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type TransitionEvent,
} from "react";
import { AlertCircle, CircleCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "./field.module.css";

type Tone = "error" | "success" | "description";

interface Line {
  key: string;
  tone: Tone;
  content: ReactNode;
}

const ICON = { error: AlertCircle, success: CircleCheck } as const;

export function FieldMessage({
  error,
  success,
  description,
  errorId,
  descriptionId,
  slot = "field",
  classNames,
}: {
  error?: ReactNode;
  success?: ReactNode;
  description?: ReactNode;
  errorId?: string;
  descriptionId?: string;
  slot?: string;
  classNames?: Partial<Record<"error" | "description" | "success", string>>;
}) {
  const tone: Tone | null = error
    ? "error"
    : success
      ? "success"
      : description
        ? "description"
        : null;
  const content = error || success || description;
  const text =
    typeof content === "string" || typeof content === "number"
      ? String(content)
      : "";
  const current: Line | null = tone
    ? { key: `${tone}\u0000${text}`, tone, content }
    : null;
  const [last, setLast] = useState<Line | null>(current);
  const [leaving, setLeaving] = useState<Line | null>(null);
  const [changed, setChanged] = useState(false);

  if ((last?.key ?? null) !== (current?.key ?? null)) {
    setLeaving(last && last.key !== current?.key ? last : null);
    setLast(current);
    setChanged(true);
  }

  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!leaving) return;
    const el = box.current?.querySelector<HTMLElement>("[data-leaving]");
    const longest = el
      ? Math.max(
          0,
          ...getComputedStyle(el)
            .transitionDuration.split(",")
            .map((t) => parseFloat(t) * (t.trim().endsWith("ms") ? 1 : 1000) || 0),
        )
      : 0;
    const id = window.setTimeout(
      () => setLeaving((l) => (l === leaving ? null : l)),
      longest + 250,
    );
    return () => window.clearTimeout(id);
  }, [leaving]);

  if (!current && !leaving) return null;
  const shown = leaving && leaving.key === current?.key ? null : leaving;
  const ids = {
    error: errorId,
    success: descriptionId,
    description: descriptionId,
  };

  const line = (l: Line, gone: boolean) => {
    const Icon = l.tone === "description" ? null : ICON[l.tone];
    return (
      <div
        key={l.key}
        data-slot="field-message-line"
        data-leaving={gone ? "" : undefined}
        data-initial={changed ? undefined : ""}
        aria-hidden={gone || undefined}
        inert={gone || undefined}
        className={styles.line}
        onTransitionEnd={
          gone
            ? (e: TransitionEvent<HTMLDivElement>) => {
                if (
                  e.target === e.currentTarget &&
                  e.propertyName === "grid-template-rows"
                ) {
                  setLeaving(null);
                }
              }
            : undefined
        }
      >
        <div className={styles.clip}>
          <p
            id={gone ? undefined : ids[l.tone]}
            data-slot={`${slot}-${l.tone}`}
            className={cn(styles.message, styles[l.tone], classNames?.[l.tone])}
          >
            {Icon && <Icon aria-hidden className={styles.icon} />}
            {l.content}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div ref={box} data-slot="field-message" className={styles.messages}>
      {shown && line(shown, true)}
      {current && line(current, false)}
    </div>
  );
}
