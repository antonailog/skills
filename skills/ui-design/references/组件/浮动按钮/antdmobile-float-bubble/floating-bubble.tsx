import React, { useEffect, useRef, useState } from "react";
import type { AriaAttributes, CSSProperties, FC, ReactElement, ReactNode } from "react";
import { animated, to, useSpring } from "react-spring";
import { useDrag } from "@use-gesture/react";
import classNames from "classnames";
import "./floating-bubble.css";

const classPrefix = "antdmobile-float-bubble";

export type Offset = { x: number; y: number };

type NativeProps<S extends string = never> = {
  className?: string;
  style?: CSSProperties & Partial<Record<S, string>>;
  tabIndex?: number;
} & AriaAttributes;

function withNativeProps<P extends NativeProps<never>>(
  props: P,
  element: ReactElement<Record<string, unknown>>
) {
  const existing = element.props;
  const p: Record<string, unknown> = { ...existing };
  if (props.className) {
    p.className = classNames(
      existing.className as string | undefined,
      props.className
    );
  }
  if (props.style) {
    p.style = {
      ...(existing.style as CSSProperties | undefined),
      ...props.style,
    };
  }
  if (props.tabIndex !== undefined) {
    p.tabIndex = props.tabIndex;
  }
  for (const key in props) {
    if (!Object.prototype.hasOwnProperty.call(props, key)) continue;
    if (key.startsWith("data-") || key.startsWith("aria-")) {
      p[key] = props[key as keyof P];
    }
  }
  return React.cloneElement(element, p);
}

export type FloatingBubbleProps = {
  onClick?: (event: React.MouseEvent<HTMLDivElement, MouseEvent>) => void;
  axis?: "x" | "y" | "xy" | "lock";
  magnetic?: "x" | "y";
  children?: ReactNode;
  offset?: Offset;
  defaultOffset?: Offset;
  onOffsetChange?: (offset: Offset) => void;
} & NativeProps<
  | "--initial-position-left"
  | "--initial-position-right"
  | "--initial-position-top"
  | "--initial-position-bottom"
  | "--z-index"
  | "--edge-distance"
  | "--size"
  | "--border-radius"
  | "--background"
>;

export const FloatingBubble: FC<FloatingBubbleProps> = (p) => {
  const axis = p.axis ?? "y";
  const defaultOffset = p.defaultOffset ?? { x: 0, y: 0 };

  const boundaryRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);

  const [innerValue, setInnerValue] = useState<Offset>(
    p.offset === undefined ? defaultOffset : p.offset
  );

  const [{ x, y, opacity }, api] = useSpring(() => ({
    x: innerValue.x,
    y: innerValue.y,
    opacity: 1,
  }));

  useEffect(() => {
    if (p.offset === undefined) return;
    api.start({ x: p.offset.x, y: p.offset.y });
  }, [p.offset, api]);

  const bind = useDrag(
    (state) => {
      let nextX = state.offset[0];
      let nextY = state.offset[1];

      if (state.last && p.magnetic) {
        const boundary = boundaryRef.current;
        const button = buttonRef.current;
        if (!boundary || !button) return;
        const boundaryRect = boundary.getBoundingClientRect();
        const buttonRect = button.getBoundingClientRect();
        if (p.magnetic === "x") {
          const compensation = x.goal - x.get();
          const leftDistance =
            buttonRect.left + compensation - boundaryRect.left;
          const rightDistance =
            boundaryRect.right - (buttonRect.right + compensation);
          if (rightDistance <= leftDistance) {
            nextX += rightDistance;
          } else {
            nextX -= leftDistance;
          }
        } else if (p.magnetic === "y") {
          const compensation = y.goal - y.get();
          const topDistance = buttonRect.top + compensation - boundaryRect.top;
          const bottomDistance =
            boundaryRect.bottom - (buttonRect.bottom + compensation);
          if (bottomDistance <= topDistance) {
            nextY += bottomDistance;
          } else {
            nextY -= topDistance;
          }
        }
      }

      const nextOffset = { x: nextX, y: nextY };
      if (p.offset === undefined) {
        api.start(nextOffset);
      } else {
        setInnerValue(nextOffset);
      }
      p.onOffsetChange?.(nextOffset);

      api.start({
        opacity: state.active ? 0.8 : 1,
      });
    },
    {
      axis: axis === "xy" ? undefined : axis,
      pointer: {
        touch: true,
      },
      filterTaps: true,
      bounds: boundaryRef,
      from: () => [x.get(), y.get()],
    }
  );

  return withNativeProps(
    p,
    <div className={classPrefix}>
      <div className={`${classPrefix}-boundary-outer`}>
        <div className={`${classPrefix}-boundary`} ref={boundaryRef} />
      </div>
      <animated.div
        {...bind()}
        style={{
          opacity,
          transform: to([x, y], (xv, yv) => `translate(${xv}px, ${yv}px)`),
        }}
        onClick={p.onClick}
        className={`${classPrefix}-button`}
        ref={buttonRef}
      >
        {p.children}
      </animated.div>
    </div>
  );
};
