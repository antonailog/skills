import { useMemo, useRef, type CSSProperties, type Ref } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { cn } from "@/lib/utils";
import {
  MOTION_TOKENS,
  useComposedRef,
  useReducedMotionSafe,
  useWidthMorph,
} from "./hooks";

export interface TextMorphClassNames {
  root?: string;
  letter?: string;
}

export interface TextMorphProps {
  children: string;
  as?: "span" | "div" | "p" | "strong";
  className?: string;
  id?: string;
  classNames?: TextMorphClassNames;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

export function TextMorph({
  children,
  as = "span",
  className,
  classNames,
  style,
  ref,
  id,
}: TextMorphProps) {
  const host = useRef<HTMLElement>(null);
  const attach = useComposedRef(host, ref);
  const reduced = useReducedMotionSafe();
  const Tag = motion[as] as typeof motion.span;

  useWidthMorph(host, reduced ? null : children);

  const letters = useMemo(() => {
    const seen: Record<string, number> = {};
    return [...children].map((ch) => {
      seen[ch] = (seen[ch] ?? 0) + 1;
      return { ch, key: `${ch}-${seen[ch]}` };
    });
  }, [children]);

  const rtlScript = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/.test(children);
  if (reduced || rtlScript) {
    return (
      <Tag
        ref={attach as Ref<HTMLSpanElement>}
        id={id}
        data-slot="text-morph"
        className={cn(classNames?.root, className)}
        style={style}
      >
        {children}
      </Tag>
    );
  }

  return (
    <Tag
      ref={attach as Ref<HTMLSpanElement>}
      id={id}
      data-slot="text-morph"
      aria-label={children}
      dir="ltr"
      className={cn(
        "inline-flex overflow-x-clip whitespace-pre",
        classNames?.root,
        className,
      )}
      style={style}
    >
      <LayoutGroup>
        <AnimatePresence mode="popLayout" initial={false}>
          {letters.map(({ ch, key }) => (
            <motion.span
              key={key}
              aria-hidden
              layout="position"
              layoutDependency={children}
              data-slot="text-morph-letter"
              className={cn("inline-block", classNames?.letter)}
              initial={{
                opacity: 0,
                filter: `blur(${MOTION_TOKENS.blur.subtle}px)`,
                y: 3,
              }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              exit={{
                opacity: 0,
                filter: `blur(${MOTION_TOKENS.blur.subtle}px)`,
                y: -3,
              }}
              transition={MOTION_TOKENS.spring.morph}
            >
              {ch === " " ? "\u00a0" : ch}
            </motion.span>
          ))}
        </AnimatePresence>
      </LayoutGroup>
    </Tag>
  );
}
