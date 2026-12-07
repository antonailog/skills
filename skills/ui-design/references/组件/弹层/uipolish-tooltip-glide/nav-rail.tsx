"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { Kbd } from "./kbd";
import styles from "./nav-rail.module.css";

const OPEN_DELAY = 260;
const WARM_WINDOW = 350;

export type NavRailItem = {
  id: string;
  label: string;
  icon: ReactNode;
  shortcut?: string;
  href?: string;
  badge?: number;
};

type Payload = { label: string; shortcut?: string };

type RailContext = {
  handle: ReturnType<typeof BaseTooltip.createHandle<Payload>>;
  orientation: "vertical" | "horizontal";
  container: HTMLElement | null;
  itemClass?: string;
};

const Context = createContext<RailContext | null>(null);

type NavRailProps = Omit<ComponentProps<"nav">, "children" | "onChange"> & {
  "aria-label"?: string;
  items: NavRailItem[];
  value?: string;
  onValueChange?: (id: string) => void;
  footer?: ReactNode;
  orientation?: "vertical" | "horizontal";
};

function token(el: Element, name: string, fallback: string) {
  return getComputedStyle(el).getPropertyValue(name).trim() || fallback;
}

function ms(value: string, fallback = 320) {
  const n = parseFloat(value);
  if (Number.isNaN(n)) return fallback;
  return value.trim().endsWith("ms") ? n : n * 1000;
}

export function NavRail({
  "aria-label": ariaLabel = "Main",
  items,
  value,
  onValueChange,
  footer,
  orientation = "vertical",
  className,
  style,
  ...props
}: NavRailProps) {
  const [handle] = useState(() => BaseTooltip.createHandle<Payload>());
  const [navEl, setNavEl] = useState<HTMLElement | null>(null);
  const container =
    navEl?.closest<HTMLElement>("dialog[open], [data-theme]") ?? null;
  const listRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const placed = useRef<{ value: string; x: number; y: number } | null>(null);
  const vertical = orientation === "vertical";

  const place = useCallback(
    (animate: boolean) => {
      const list = listRef.current;
      const indicator = indicatorRef.current;
      if (!list || !indicator) return;
      const item = value
        ? list.querySelector<HTMLElement>(`[data-id="${CSS.escape(value)}"]`)
        : null;
      if (!item || !value) {
        indicator.removeAttribute("data-visible");
        placed.current = null;
        return;
      }
      const box = item.getBoundingClientRect();
      const origin = list.getBoundingClientRect();
      const x = box.left - origin.left;
      const y = box.top - origin.top;
      const last = placed.current;
      indicator.setAttribute("data-visible", "");
      indicator.style.width = `${box.width}px`;
      indicator.style.height = `${box.height}px`;
      if (last && last.value === value && last.x === x && last.y === y) return;

      let from = last ? `translate(${last.x}px, ${last.y}px)` : null;
      const running = indicator.getAnimations();
      if (running.length) {
        from = getComputedStyle(indicator).transform;
        running.forEach((a) => a.cancel());
      }
      const to = `translate(${x}px, ${y}px)`;
      indicator.style.transform = to;
      placed.current = { value, x, y };

      const moved = last && last.value !== value;
      if (
        !animate ||
        !moved ||
        !from ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      indicator.animate([{ transform: from }, { transform: to }], {
        duration: ms(token(list, "--ui-dur-glide", "320ms")),
        easing: token(list, "--ui-ease-glide", "ease-out"),
        fill: "backwards",
      });
    },
    [value],
  );

  useLayoutEffect(() => {
    place(true);
    listRef.current?.setAttribute("data-ready", "");
  }, [place, orientation]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let frame = 0;
    const remeasure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => place(false));
    };
    const observer = new ResizeObserver(remeasure);
    observer.observe(list);
    for (const item of list.querySelectorAll("[data-id]")) observer.observe(item);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [place, items.length]);

  function onKeyDown(e: KeyboardEvent<HTMLElement>) {
    const prev = vertical ? "ArrowUp" : "ArrowLeft";
    const next = vertical ? "ArrowDown" : "ArrowRight";
    if (![prev, next, "Home", "End"].includes(e.key)) return;
    const all = [
      ...e.currentTarget.querySelectorAll<HTMLElement>("[data-rail-item]"),
    ];
    const at = all.indexOf(document.activeElement as HTMLElement);
    if (at === -1) return;
    e.preventDefault();
    const to =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? all.length - 1
          : (at + (e.key === next ? 1 : -1) + all.length) % all.length;
    all[to]?.focus();
  }

  return (
    <Context.Provider
      value={{ handle, orientation, container, itemClass: styles.item }}
    >
      <BaseTooltip.Provider delay={OPEN_DELAY} timeout={WARM_WINDOW}>
        <nav
          ref={setNavEl}
          aria-label={ariaLabel}
          data-orientation={orientation}
          className={className ? `${styles.rail} ${className}` : styles.rail}
          style={
            {
              "--nav-rail-items": items.length,
              "--nav-rail-count": items.length + (footer ? 1 : 0),
              ...style,
            } as CSSProperties
          }
          onKeyDown={onKeyDown}
          {...props}
        >
          <div ref={listRef} className={styles.track}>
            <span
              ref={indicatorRef}
              className={styles.indicator}
              aria-hidden="true"
            />
            <ul className={styles.list}>
              {items.map((item) => {
                const current = item.id === value;
                const count = item.badge && item.badge > 0 ? item.badge : 0;
                const name = count ? `${item.label}, ${count} new` : item.label;
                const element = item.href ? (
                  <a href={item.href} />
                ) : (
                  <button type="button" />
                );
                return (
                  <li key={item.id} className={styles.cell}>
                    <BaseTooltip.Trigger
                      handle={handle}
                      payload={{ label: item.label, shortcut: item.shortcut }}
                      delay={OPEN_DELAY}
                      render={element}
                      data-id={item.id}
                      data-rail-item=""
                      data-current={current || undefined}
                      aria-label={name}
                      aria-current={current ? "page" : undefined}
                      className={styles.item}
                      onClick={() => onValueChange?.(item.id)}
                    >
                      <span className={styles.icon} aria-hidden="true">
                        {item.icon}
                      </span>
                      {count > 0 && (
                        <span className={styles.badge} aria-hidden="true">
                          {count > 99 ? "99+" : count}
                        </span>
                      )}
                    </BaseTooltip.Trigger>
                  </li>
                );
              })}
            </ul>
          </div>
          {footer && <div className={styles.footer}>{footer}</div>}
        </nav>
        <RailTooltip />
      </BaseTooltip.Provider>
    </Context.Provider>
  );
}

function RailTooltip() {
  const rail = useContext(Context)!;
  const [gliding, setGliding] = useState(false);
  const open = useRef(false);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const [positioner, setPositioner] = useState<HTMLDivElement | null>(null);
  const before = useRef<{ width: number; height: number } | null>(null);

  useEffect(() => {
    if (!positioner || !gliding) return;
    const read = () => {
      const computed = getComputedStyle(positioner);
      return {
        x: parseFloat(computed.left) || 0,
        y: parseFloat(computed.top) || 0,
        width:
          parseFloat(positioner.style.getPropertyValue("--positioner-width")) ||
          0,
        height:
          parseFloat(
            positioner.style.getPropertyValue("--positioner-height"),
          ) || 0,
      };
    };
    let last = read();
    const observer = new MutationObserver(() => {
      const next = read();
      const moved = next.x !== last.x || next.y !== last.y;
      const resized =
        next.width > 0 &&
        (next.width !== last.width || next.height !== last.height);
      if (!moved && !resized) return;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const timing = {
        duration: ms(token(positioner, "--ui-dur-glide", "320ms")),
        easing: token(positioner, "--ui-ease-glide", "ease-out"),
        fill: "backwards" as const,
      };
      if (moved) {
        const flying = positioner.getBoundingClientRect();
        positioner
          .getAnimations()
          .forEach((a) => a.id === "glide" && a.cancel());
        const landed = positioner.getBoundingClientRect();
        const from = `${last.x - next.x + flying.left - landed.left}px ${last.y - next.y + flying.top - landed.top}px`;
        if (!still)
          positioner.animate(
            [{ translate: from }, { translate: "0px 0px" }],
            { id: "glide", ...timing },
          );
      }
      const popup = positioner.firstElementChild;
      const from = before.current;
      if (resized) before.current = null;
      if (resized && from && popup && !still) {
        popup.animate(
          [
            { width: `${from.width}px`, height: `${from.height}px` },
            { width: `${next.width}px`, height: `${next.height}px` },
          ],
          { id: "resize", ...timing },
        );
      }
      last = next;
    });
    observer.observe(positioner, {
      attributes: true,
      attributeFilter: ["style"],
    });
    return () => observer.disconnect();
  }, [positioner, gliding]);

  return (
    <BaseTooltip.Root
      handle={rail.handle}
      onOpenChange={(next) => {
        open.current = next;
        cancelAnimationFrame(frame.current);
        if (next)
          frame.current = requestAnimationFrame(() => {
            frame.current = requestAnimationFrame(() => setGliding(true));
          });
      }}
      onOpenChangeComplete={(done) => {
        if (!done && !open.current) setGliding(false);
      }}
    >
      {({ payload }) => (
        <BaseTooltip.Portal container={rail.container ?? undefined}>
          <BaseTooltip.Positioner
            ref={setPositioner}
            className={styles.positioner}
            side={rail.orientation === "vertical" ? "inline-end" : "top"}
            sideOffset={8}
            collisionPadding={8}
            collisionBoundary={rail.container ?? undefined}
            data-glide={gliding || undefined}
          >
            <BaseTooltip.Popup className={styles.tooltip} aria-hidden="true">
              <BaseTooltip.Viewport className={styles.viewport}>
                <BeforeResize
                  label={payload?.label}
                  shortcut={payload?.shortcut}
                  positioner={positioner}
                  boxRef={before}
                />
                {payload && (
                  <span className={styles.tip}>
                    <span className={styles.tipLabel}>{payload.label}</span>
                    {payload.shortcut && (
                      <Kbd
                        className={styles.tipKbd}
                        keys={["mod", payload.shortcut]}
                        variant="plain"
                        size="sm"
                      />
                    )}
                  </span>
                )}
              </BaseTooltip.Viewport>
            </BaseTooltip.Popup>
          </BaseTooltip.Positioner>
        </BaseTooltip.Portal>
      )}
    </BaseTooltip.Root>
  );
}

const taken = new WeakSet<object>();

function BeforeResize({
  label,
  shortcut,
  positioner,
  boxRef,
}: {
  label?: string;
  shortcut?: string;
  positioner: HTMLElement | null;
  boxRef: { current: { width: number; height: number } | null };
}) {
  useLayoutEffect(() => {
    const popup = positioner?.firstElementChild;
    if (!popup || taken.has(boxRef)) return;
    taken.add(boxRef);
    queueMicrotask(() => taken.delete(boxRef));
    const { width, height } = popup.getBoundingClientRect();
    boxRef.current = width > 0 ? { width, height } : null;
    popup.getAnimations().forEach((a) => a.id === "resize" && a.cancel());
  }, [label, shortcut, positioner, boxRef]);
  return null;
}

type NavRailTooltipGroupProps = {
  root?: HTMLElement | null;
  orientation?: "vertical" | "horizontal";
  children: ReactNode;
};

export function NavRailTooltipGroup({
  root = null,
  orientation = "vertical",
  children,
}: NavRailTooltipGroupProps) {
  const [handle] = useState(() => BaseTooltip.createHandle<Payload>());
  const container =
    root?.closest<HTMLElement>("dialog[open], [data-theme]") ?? null;
  return (
    <Context.Provider value={{ handle, orientation, container }}>
      <BaseTooltip.Provider delay={OPEN_DELAY} timeout={WARM_WINDOW}>
        {children}
        <RailTooltip />
      </BaseTooltip.Provider>
    </Context.Provider>
  );
}

type NavRailTriggerProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  label: string;
  shortcut?: string;
  disabled?: boolean;
  ref?: Ref<HTMLButtonElement>;
  children: ReactElement;
};

export function NavRailTrigger({
  label,
  shortcut,
  disabled = false,
  children,
  ...props
}: NavRailTriggerProps) {
  const rail = useContext(Context);
  const handle = rail?.handle;
  useEffect(() => {
    if (disabled) handle?.close();
  }, [disabled, handle]);
  if (!rail) return children;
  return (
    <BaseTooltip.Trigger
      {...props}
      handle={rail.handle}
      payload={{ label, shortcut }}
      delay={OPEN_DELAY}
      disabled={disabled}
      render={children}
      data-rail-item=""
      className={rail.itemClass}
    />
  );
}
