import * as React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RatingProps {
  value: number;
  onValueChange?: (value: number) => void;
  readonly?: boolean;
  halfIncrements?: boolean;
  size?: "small" | "medium" | "large";
  hover?: boolean;
  max?: number;
  className?: string;
}

const SIZE_CLASSES = {
  small: "size-3.5",
  medium: "size-4",
  large: "size-5",
};

export function Rating({
  value,
  onValueChange,
  readonly = false,
  halfIncrements = false,
  size = "medium",
  hover = false,
  max = 5,
  className,
}: RatingProps) {
  const [hovered, setHovered] = React.useState<number | null>(null);
  const displayValue = !readonly && hover && hovered !== null ? hovered : value;
  const iconClass = SIZE_CLASSES[size];

  return (
    <div
      role={readonly ? "img" : "radiogroup"}
      aria-label={`Rating: ${value} out of ${max} stars`}
      className={cn("inline-flex items-center gap-0.5", className)}
      onMouseLeave={() => setHovered(null)}
    >
      {Array.from({ length: max }, (_, idx) => {
        const starIndex = idx + 1;
        const fillAmount = Math.min(1, Math.max(0, displayValue - idx));
        const clipPct = halfIncrements
          ? Math.round(fillAmount * 2) * 50
          : fillAmount >= 0.5
            ? 100
            : 0;

        if (readonly) {
          return (
            <span key={starIndex} className="relative inline-flex">
              <Star
                className={cn(iconClass, "text-muted-foreground/30")}
                aria-hidden="true"
              />
              {clipPct > 0 && (
                <span
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: `${clipPct}%` }}
                >
                  <Star
                    className={cn(
                      iconClass,
                      "fill-amber-400 text-amber-400",
                    )}
                    aria-hidden="true"
                  />
                </span>
              )}
            </span>
          );
        }

        return (
          <button
            key={starIndex}
            type="button"
            role="radio"
            aria-checked={Math.round(value) === starIndex}
            aria-label={`${starIndex} ${starIndex === 1 ? "star" : "stars"}`}
            onMouseEnter={() => hover && setHovered(starIndex)}
            onClick={() => onValueChange?.(starIndex)}
            className="cursor-pointer rounded-xs p-0.5 transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <Star
              className={cn(
                iconClass,
                starIndex <= displayValue
                  ? "fill-amber-400 text-amber-400"
                  : "text-muted-foreground/35",
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
