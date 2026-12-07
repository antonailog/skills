// 来源：https://uselayouts.com/docs/components/polaroid-drag | 许可证：MIT (https://github.com/iurvish/uselayouts/blob/main/LICENSE)
// 移植修改：framer-motion 改为 motion/react；将 min-h-screen 改为适配 1500×560 布局类迷你应用框；修复 React 19 containerRef 类型；顶部增加胶带/图钉装饰切换与重置位置按钮以覆盖全部原作 props。

import React, { createContext, useContext, useId, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useVelocity,
  type PanInfo,
} from "motion/react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";

interface PolaroidContextValue {
  containerRef: React.RefObject<HTMLDivElement | null>;
  bringToFront: (id: string) => void;
  getZIndex: (id: string) => number;
  enableConstraints: boolean;
}

const PolaroidContext = createContext<PolaroidContextValue | null>(null);

function usePolaroid() {
  const context = useContext(PolaroidContext);
  if (!context) {
    throw new Error(
      "Polaroid components must be used within a <PolaroidGallery />",
    );
  }
  return context;
}

export interface PolaroidGalleryProps
  extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  enableConstraints?: boolean;
}

export const PolaroidGallery = React.forwardRef<
  HTMLDivElement,
  PolaroidGalleryProps
>(({ children, className, enableConstraints = true, ...props }, ref) => {
  const internalRef = useRef<HTMLDivElement | null>(null);
  const containerRef =
    (ref as React.RefObject<HTMLDivElement | null>) || internalRef;
  const [cardOrder, setCardOrder] = useState<string[]>([]);

  const bringToFront = (id: string) => {
    setCardOrder((prev) => [...prev.filter((cardId) => cardId !== id), id]);
  };

  const getZIndex = (id: string) => {
    const index = cardOrder.indexOf(id);
    return index === -1 ? 10 : 10 + index;
  };

  return (
    <PolaroidContext.Provider
      value={{
        containerRef,
        bringToFront,
        getZIndex,
        enableConstraints,
      }}
    >
      <div
        ref={containerRef}
        className={cn(
          "relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden bg-[#f6f4f6] px-6 py-8 dark:bg-neutral-900",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </PolaroidContext.Provider>
  );
});
PolaroidGallery.displayName = "PolaroidGallery";

export interface PolaroidArenaProps
  extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const PolaroidArena = React.forwardRef<
  HTMLDivElement,
  PolaroidArenaProps
>(({ children, className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        "relative z-10 flex h-full w-full max-w-5xl flex-wrap items-center justify-center gap-8 md:gap-12",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
});
PolaroidArena.displayName = "PolaroidArena";

export interface PolaroidCardProps {
  id?: string;
  src: string;
  alt?: string;
  caption?: string;
  aspectRatio?: "square" | "portrait" | "classic" | "landscape";
  rotate?: number;
  initialX?: number;
  initialY?: number;
  textColor?: string;
  size?: "sm" | "md" | "lg";
  showTape?: boolean;
  showPin?: boolean;
  className?: string;
}

export const PolaroidCard: React.FC<PolaroidCardProps> = ({
  id,
  src,
  alt = "Polaroid photo",
  caption,
  aspectRatio = "square",
  rotate = 0,
  initialX = 0,
  initialY = 0,
  textColor,
  size = "md",
  showTape = false,
  showPin = false,
  className,
}) => {
  const generatedId = useId();
  const cardId = id || generatedId;
  const { containerRef, bringToFront, getZIndex, enableConstraints } =
    usePolaroid();
  const [isDragging, setIsDragging] = useState(false);

  const x = useMotionValue(initialX);
  const y = useMotionValue(initialY);

  const xVelocity = useVelocity(x);
  const rawTilt = useTransform(xVelocity, [-2000, 0, 2000], [-18, 0, 18]);
  const smoothTilt = useSpring(rawTilt, { stiffness: 350, damping: 25 });
  const dynamicRotate = useTransform(smoothTilt, (v) =>
    isDragging ? rotate + v : rotate,
  );

  const handleDragStart = () => {
    setIsDragging(true);
    bringToFront(cardId);
  };

  const handleDragEnd = (
    _e: MouseEvent | TouchEvent | PointerEvent,
    _info: PanInfo,
  ) => {
    setIsDragging(false);
  };

  const sizeClasses = {
    sm: "w-[220px] p-2.5 pb-8",
    md: "w-[260px] p-3 pb-10",
    lg: "w-[310px] p-3.5 pb-12",
  }[size];

  const aspectClasses = {
    square: "aspect-square",
    portrait: "aspect-[3/4]",
    classic: "aspect-[4/5]",
    landscape: "aspect-[4/3]",
  }[aspectRatio];

  const captionSizes = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
  }[size];

  const zIndex = getZIndex(cardId);

  return (
    <div
      style={{ zIndex }}
      className="relative flex items-center justify-center [perspective:1000px]"
    >
      <motion.div
        style={{
          x,
          y,
          rotate: dynamicRotate,
          zIndex,
          touchAction: "none",
          transformOrigin: "top center",
        }}
        drag
        dragConstraints={enableConstraints ? containerRef : false}
        dragElastic={0.15}
        dragMomentum={true}
        whileHover={{
          scale: isDragging ? 1.05 : 1.02,
          transition: { duration: 0.2 },
        }}
        whileTap={{
          scale: 1.05,
          cursor: "grabbing",
        }}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onPointerDown={() => bringToFront(cardId)}
        className={cn(
          "relative cursor-grab select-none rounded-[2px] border border-neutral-100/60 bg-white transition-shadow duration-300 active:cursor-grabbing",
          sizeClasses,
          isDragging
            ? "shadow-[0_30px_60px_-12px_rgba(0,0,0,0.22),0_18px_36px_-18px_rgba(0,0,0,0.18)]"
            : "shadow-[0_10px_30px_rgba(0,0,0,0.06),0_4px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.1)]",
          className,
        )}
      >
        {showTape && (
          <div
            className="pointer-events-none absolute -top-3 left-1/2 z-20 h-7 w-24 -translate-x-1/2 -rotate-2 border-b border-t border-amber-200/50 bg-amber-100/75 shadow-xs backdrop-blur-[1px]"
            style={{
              clipPath:
                "polygon(0% 10%, 5% 0%, 95% 0%, 100% 10%, 98% 90%, 95% 100%, 5% 100%, 2% 90%)",
            }}
          />
        )}

        {showPin && (
          <div className="pointer-events-none absolute -top-2 left-1/2 z-20 flex h-4 w-4 -translate-x-1/2 items-center justify-center rounded-full border-2 border-red-600 bg-red-500 shadow-md">
            <div className="h-1.5 w-1.5 rounded-full bg-white/70" />
          </div>
        )}

        <div
          className={cn(
            "relative mb-3.5 w-full overflow-hidden rounded-[1px] bg-neutral-100",
            aspectClasses,
          )}
        >
          <img
            src={src}
            alt={alt}
            draggable={false}
            className="pointer-events-none h-full w-full select-none object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/5 via-white/5 to-white/20" />
          <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/5" />
        </div>

        {caption && (
          <div
            className={cn(
              "pointer-events-none w-full select-none text-center font-normal tracking-normal",
              captionSizes,
            )}
            style={{
              fontFamily:
                '"Dawning of a New Day", "Bradley Hand", "Snell Roundhand", "Segoe Print", cursive',
              color: textColor || "#333333",
            }}
          >
            {caption}
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 rounded-[2px] bg-gradient-to-tr from-stone-100/10 via-transparent to-white/30" />
      </motion.div>
    </div>
  );
};

const STYLES = [
  { key: "clean", label: "原作极简" },
  { key: "tape", label: "纸胶带装饰" },
  { key: "pin", label: "图钉固定" },
] as const;

type StyleKey = (typeof STYLES)[number]["key"];

export default function PolaroidDragDemo() {
  const [styleMode, setStyleMode] = useState<StyleKey>("clean");
  const [resetKey, setResetKey] = useState(0);

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-[#f6f4f6] dark:bg-neutral-900">
      <div className="absolute inset-x-4 top-4 z-30 flex items-center justify-between gap-2">
        <VariantTabs
          items={STYLES}
          value={styleMode}
          onChange={setStyleMode}
        />
        <button
          type="button"
          onClick={() => setResetKey((k) => k + 1)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
        >
          <RotateCcw className="size-3.5" />
          重置摆位
        </button>
      </div>

      <PolaroidGallery key={resetKey} className="pt-16">
        <PolaroidArena>
          <PolaroidCard
            id="card-1"
            src="https://images.unsplash.com/photo-1518495973542-4542c06a5843?q=80&w=800&auto=format&fit=crop"
            alt="Lucidity of dreams"
            caption="Lucidity of dreams"
            aspectRatio="square"
            rotate={-6}
            textColor="rgb(51, 28, 46)"
            showTape={styleMode === "tape"}
            showPin={styleMode === "pin"}
          />

          <PolaroidCard
            id="card-2"
            src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=800&auto=format&fit=crop"
            alt="The garden of memories"
            caption="The garden of memories"
            aspectRatio="portrait"
            rotate={6}
            textColor="rgb(51, 51, 51)"
            showTape={styleMode === "tape"}
            showPin={styleMode === "pin"}
          />

          <PolaroidCard
            id="card-3"
            src="https://images.unsplash.com/photo-1470240731273-7821a6eeb6bd?q=80&w=800&auto=format&fit=crop"
            alt="Whispers of the sea"
            caption="Whispers of the sea"
            aspectRatio="square"
            rotate={-2}
            textColor="rgb(44, 53, 64)"
            showTape={styleMode === "tape"}
            showPin={styleMode === "pin"}
          />
        </PolaroidArena>
      </PolaroidGallery>
    </div>
  );
}
