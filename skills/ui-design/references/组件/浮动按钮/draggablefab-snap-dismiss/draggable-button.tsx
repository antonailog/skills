import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import "./draggable-button.css";

function CloseBoldSvg() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M2.5,14.55a1,1,0,0,1-.71-.29,1,1,0,0,1,0-1.42L6.62,8,1.79,3.15a1,1,0,0,1,1.42-1.4L8,6.61l4.76-4.77a1,1,0,1,1,1.42,1.42L9.44,8l4.77,4.82a1,1,0,1,1-1.42,1.4L8,9.44,3.21,14.26A1,1,0,0,1,2.5,14.55Z"
        fill="#fff"
      />
    </svg>
  );
}

export interface DraggableButtonProps {
  containerRef: RefObject<HTMLDivElement | null>;
  blurDelay?: number;
  children?: ReactNode;
  className?: string;
  closeButtonBottom?: number;
  closeButtonClassName?: string;
  isVisible?: boolean;
  onClick?: () => void;
  onClose?: () => void;
  onStateChange?: (state: {
    edge: "left" | "right";
    status: "active" | "idle" | "dragging" | "dismissed";
  }) => void;
  overlayClassName?: string;
  stickyEdge?: "left" | "right";
  verticalThreshold?: number;
  xOffset?: number;
  yPosition?: number;
}

export function DraggableButton({
  containerRef,
  blurDelay = 3000,
  children = "Assist",
  className = "",
  closeButtonBottom = 40,
  closeButtonClassName = "",
  isVisible: isVisibleProp,
  onClick,
  onClose,
  onStateChange,
  overlayClassName = "",
  stickyEdge = "left",
  verticalThreshold = 48,
  xOffset = 12,
  yPosition = 140,
}: DraggableButtonProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isCloseHovered, setIsCloseHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(isVisibleProp ?? true);
  const [isIdle, setIsIdle] = useState(false);
  const [edge, setEdge] = useState<"left" | "right">(stickyEdge);

  const buttonElemRef = useRef<HTMLDivElement>(null);
  const closeButtonElemRef = useRef<HTMLDivElement>(null);

  const dataRef = useRef({
    isCloseButtonHovered: false,
    isPointerDown: false,
    hasMoved: false,
    startClientX: 0,
    startClientY: 0,
    timeoutId: null as ReturnType<typeof setTimeout> | null,
    edge: stickyEdge as "left" | "right",
  });

  const scheduleIdleFade = useCallback(
    (currentEdge: "left" | "right") => {
      if (dataRef.current.timeoutId) clearTimeout(dataRef.current.timeoutId);
      dataRef.current.timeoutId = setTimeout(() => {
        setIsIdle(true);
        if (buttonElemRef.current) {
          buttonElemRef.current.style.opacity = "0.5";
        }
        onStateChange?.({ edge: currentEdge, status: "idle" });
      }, blurDelay);
    },
    [blurDelay, onStateChange]
  );

  // 初始化位置到容器内
  useLayoutEffect(() => {
    const container = containerRef.current;
    const btn = buttonElemRef.current;
    if (!container || !btn) return;
    const cw = container.clientWidth;
    const ch = container.clientHeight;
    const bw = btn.offsetWidth;
    const bh = btn.offsetHeight;
    const clampedTop = Math.max(
      verticalThreshold,
      Math.min(yPosition, ch - verticalThreshold - bh)
    );
    const initialLeft = stickyEdge === "right" ? Math.max(0, cw - bw - xOffset) : xOffset;
    btn.style.transition = "opacity 0.25s linear";
    btn.style.top = `${clampedTop}px`;
    btn.style.left = `${initialLeft}px`;
    btn.style.opacity = "1";
    dataRef.current.edge = stickyEdge;
    setEdge(stickyEdge);
    setIsIdle(false);
    scheduleIdleFade(stickyEdge);

    return () => {
      if (dataRef.current.timeoutId) clearTimeout(dataRef.current.timeoutId);
    };
  }, [containerRef, stickyEdge, verticalThreshold, xOffset, yPosition, isVisible, scheduleIdleFade]);

  useEffect(() => {
    if (isVisibleProp !== undefined) {
      setIsVisible(isVisibleProp);
    }
  }, [isVisibleProp]);

  const moveAt = useCallback(
    (clientX: number, clientY: number) => {
      const container = containerRef.current;
      const btn = buttonElemRef.current;
      const closeBtn = closeButtonElemRef.current;
      if (!container || !btn || !closeBtn) return;

      const dx = clientX - dataRef.current.startClientX;
      const dy = clientY - dataRef.current.startClientY;
      if (!dataRef.current.hasMoved && Math.hypot(dx, dy) < 4) {
        return;
      }

      const cRect = container.getBoundingClientRect();
      const bw = btn.clientWidth;
      const bh = btn.clientHeight;

      const localX = clientX - cRect.left;
      const localY = clientY - cRect.top;

      let topPosition = localY - bh / 2;
      let leftPosition = localX - bw / 2;

      const maxTop = Math.max(0, cRect.height - bh);
      const maxLeft = Math.max(0, cRect.width - bw);

      topPosition = Math.max(0, Math.min(topPosition, maxTop));
      leftPosition = Math.max(0, Math.min(leftPosition, maxLeft));

      const closeRect = closeBtn.getBoundingClientRect();
      const btnViewportLeft = cRect.left + leftPosition;
      const btnViewportTop = cRect.top + topPosition;
      const btnViewportRight = btnViewportLeft + bw;
      const btnViewportBottom = btnViewportTop + bh;

      const hovered =
        btnViewportBottom > closeRect.top &&
        btnViewportTop < closeRect.bottom &&
        btnViewportRight > closeRect.left &&
        btnViewportLeft < closeRect.right;

      dataRef.current.isCloseButtonHovered = hovered;
      setIsCloseHovered(hovered);
      closeBtn.style.transform = hovered
        ? "translate(-50%, 0) scale(1.2)"
        : "translate(-50%, 0)";

      btn.style.transition = "none";
      btn.style.top = `${topPosition}px`;
      btn.style.left = `${leftPosition}px`;
      btn.style.opacity = "1";

      if (!dataRef.current.hasMoved) {
        dataRef.current.hasMoved = true;
        setIsDragging(true);
        setIsIdle(false);
        onStateChange?.({ edge: dataRef.current.edge, status: "dragging" });
      }
    },
    [containerRef, onStateChange]
  );

  const finishDrag = useCallback(
    (clientX: number, clientY: number) => {
      if (!dataRef.current.isPointerDown) return;
      dataRef.current.isPointerDown = false;

      const container = containerRef.current;
      const btn = buttonElemRef.current;
      const closeBtn = closeButtonElemRef.current;

      if (closeBtn) {
        closeBtn.style.transform = "translate(-50%, 0)";
      }

      if (dataRef.current.hasMoved && container && btn) {
        const cRect = container.getBoundingClientRect();
        const bw = btn.clientWidth;
        const bh = btn.clientHeight;
        const localX = clientX - cRect.left;
        const localY = clientY - cRect.top;

        if (dataRef.current.isCloseButtonHovered) {
          dataRef.current.isCloseButtonHovered = false;
          dataRef.current.hasMoved = false;
          setIsCloseHovered(false);
          setIsDragging(false);
          onClose?.();
          onStateChange?.({ edge: dataRef.current.edge, status: "dismissed" });
          if (isVisibleProp === undefined) {
            setIsVisible(false);
          }
          return;
        }

        const shouldStickOnLeft = localX < cRect.width / 2;
        const nextEdge: "left" | "right" = shouldStickOnLeft ? "left" : "right";
        dataRef.current.edge = nextEdge;
        setEdge(nextEdge);

        let snappedCenterY: number;
        if (cRect.height - localY < verticalThreshold) {
          snappedCenterY = cRect.height - (verticalThreshold + bh / 2);
        } else if (localY < verticalThreshold) {
          snappedCenterY = verticalThreshold + bh / 2;
        } else {
          snappedCenterY = localY;
        }
        const snappedTop = Math.max(
          0,
          Math.min(snappedCenterY - bh / 2, Math.max(0, cRect.height - bh))
        );
        const snappedLeft = shouldStickOnLeft
          ? xOffset
          : Math.max(0, cRect.width - bw - xOffset);

        btn.style.transition =
          "left 0.45s cubic-bezier(0.22, 1, 0.36, 1), top 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s linear";
        btn.style.top = `${snappedTop}px`;
        btn.style.left = `${snappedLeft}px`;
        btn.style.opacity = "1";

        dataRef.current.hasMoved = false;
        setIsCloseHovered(false);
        setIsDragging(false);
        onStateChange?.({ edge: nextEdge, status: "active" });
        scheduleIdleFade(nextEdge);
      } else {
        dataRef.current.hasMoved = false;
        onClick?.();
        onStateChange?.({ edge: dataRef.current.edge, status: "active" });
        scheduleIdleFade(dataRef.current.edge);
      }
    },
    [
      containerRef,
      verticalThreshold,
      xOffset,
      onClose,
      onClick,
      onStateChange,
      isVisibleProp,
      scheduleIdleFade,
    ]
  );

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!dataRef.current.isPointerDown) return;
      moveAt(e.clientX, e.clientY);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!dataRef.current.isPointerDown) return;
      finishDrag(e.clientX, e.clientY);
    };
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [moveAt, finishDrag]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    if (dataRef.current.timeoutId) clearTimeout(dataRef.current.timeoutId);
    dataRef.current.isPointerDown = true;
    dataRef.current.hasMoved = false;
    dataRef.current.startClientX = e.clientX;
    dataRef.current.startClientY = e.clientY;
    setIsIdle(false);
    if (buttonElemRef.current) {
      buttonElemRef.current.style.opacity = "1";
    }
    onStateChange?.({ edge, status: "active" });
  };

  return (
    <>
      <div
        ref={buttonElemRef}
        role="button"
        tabIndex={0}
        aria-label="Draggable floating action button"
        data-idle={isIdle ? "true" : undefined}
        data-edge={edge}
        className={`draggablefab-snap-dismiss-btn ${className} ${
          isVisible ? "" : "draggablefab-snap-dismiss-hidden"
        }`.trim()}
        onPointerDown={handlePointerDown}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (buttonElemRef.current) buttonElemRef.current.style.opacity = "1";
            setIsIdle(false);
            onClick?.();
            scheduleIdleFade(edge);
          }
        }}
      >
        {children}
      </div>

      <div
        ref={closeButtonElemRef}
        aria-hidden={!isDragging}
        className={`draggablefab-snap-dismiss-close ${
          isCloseHovered ? "draggablefab-snap-dismiss-close-hovered" : ""
        } ${closeButtonClassName}`.trim()}
        style={{
          bottom: isDragging ? closeButtonBottom : -80,
        }}
      >
        <CloseBoldSvg />
      </div>

      {isDragging && (
        <div
          className={`draggablefab-snap-dismiss-overlay ${overlayClassName}`.trim()}
        />
      )}
    </>
  );
}
