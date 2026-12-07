import classNames from "classnames";
import { ChevronRight, X } from "lucide-react";
import { nanoid } from "nanoid";
import React, {
  memo,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import "./floatmenu-edge-smart.css";

export type Position =
  | "top left"
  | "top right"
  | "bottom left"
  | "bottom right";

export interface Theme {
  menuBackgroundColor?: string;
  menuItemHoverColor?: string;
  menuItemHoverTextColor?: string;
  primary?: string;
  secondary?: string;
  menuItemTextColor?: string;
}

export interface MenuItemProps {
  name: string;
  id?: string;
  items?: MenuItemProps[];
  selected?: boolean;
  icon?: ReactNode;
}

export interface FloatMenuProps {
  containerRef: RefObject<HTMLDivElement | null>;
  autoFlipMenu?: boolean;
  bringMenuToFocus?: boolean;
  children?: ReactNode;
  closeOnClickOutside?: boolean;
  dimension?: number;
  disableHeader?: boolean;
  items?: MenuItemProps[];
  onSelect?: (path: string) => void;
  onQuadrantChange?: (info: {
    vertical: "down" | "up";
    horizontal: "left" | "center" | "right";
    submenuDir: "right" | "left";
  }) => void;
  shape?: "circle" | "square";
  startOffset?: number;
  startPosition?: Position;
  theme?: Theme;
  width?: number;
  pin?: boolean;
}

export const defaultTheme: Required<Theme> = {
  menuBackgroundColor: "var(--card, #FFFFFF)",
  menuItemHoverColor: "#318CE7",
  menuItemHoverTextColor: "#FFFFFF",
  menuItemTextColor: "var(--foreground, #111111)",
  primary: "#318CE7",
  secondary: "#FFFFFF",
};

type ContextModel = {
  dimension: number;
  items: MenuItemProps[];
  shape: "circle" | "square";
  theme: Required<Theme>;
  disableHeader: boolean;
  width: number;
  closeOnClickOutside: boolean;
  submenuDir: "right" | "left";
};

const MenuContext = React.createContext<ContextModel>({
  dimension: 44,
  items: [],
  shape: "circle",
  theme: defaultTheme,
  disableHeader: false,
  width: 210,
  closeOnClickOutside: true,
  submenuDir: "right",
});

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(val, max));
}

function getInitialCoords(
  pos: Position,
  containerWidth: number,
  containerHeight: number,
  dimension: number,
  offset: number
): { left: number; top: number } {
  const maxLeft = Math.max(offset, containerWidth - dimension - offset);
  const maxTop = Math.max(offset, containerHeight - dimension - offset);
  switch (pos) {
    case "top right":
      return { left: maxLeft, top: offset };
    case "bottom left":
      return { left: offset, top: maxTop };
    case "bottom right":
      return { left: maxLeft, top: maxTop };
    case "top left":
    default:
      return { left: offset, top: offset };
  }
}

interface InternalMenuItemProps extends MenuItemProps {
  id: string;
  selected: boolean;
}

interface MenuViewProps {
  items: MenuItemProps[];
  open: boolean | null;
  onClose?: () => void;
  closeImmediate?: boolean;
  onRender?: (height: number, width: number) => void;
  disableHeader?: boolean;
  disableAnimation?: boolean;
  isSubMenu?: boolean;
  onSelect?: (path: string) => void;
  headRef?: RefObject<HTMLDivElement | null>;
  parentPath?: string;
}

const MenuItemRow = memo(function MenuItemRow({
  item,
  open,
  parentPath,
  onSelect,
  onMouseEnter,
  onMouseLeave,
  onToggleSubMenu,
}: {
  item: InternalMenuItemProps;
  open: boolean | null;
  parentPath: string;
  onSelect: (path: string) => void;
  onMouseEnter: (id: string) => void;
  onMouseLeave: (id: string) => void;
  onToggleSubMenu: (id: string) => void;
}) {
  const { width, submenuDir } = useContext(MenuContext);
  const subItems = item.items ?? [];
  const hasSub = subItems.length > 0;
  const canShowSubMenu = hasSub && item.selected;
  const fullPath = parentPath ? `${parentPath} / ${item.name}` : item.name;

  const handlePointerDown = useCallback(
    (ev: ReactPointerEvent<HTMLLIElement>) => {
      ev.stopPropagation();
      ev.preventDefault();
      if (!hasSub) {
        onSelect(fullPath);
      } else {
        onToggleSubMenu(item.id);
      }
    },
    [hasSub, onSelect, fullPath, onToggleSubMenu, item.id]
  );

  const handleKeyUp = useCallback(
    (ev: KeyboardEvent<HTMLLIElement>) => {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      ev.stopPropagation();
      if (hasSub) {
        onToggleSubMenu(item.id);
      } else {
        onSelect(fullPath);
      }
    },
    [hasSub, onToggleSubMenu, onSelect, fullPath, item.id]
  );

  return (
    <li
      className="floatmenu-edge-smart-item"
      data-selected={item.selected ? "true" : undefined}
      role="menuitem"
      tabIndex={open ? 0 : -1}
      onKeyUp={handleKeyUp}
      onPointerDown={handlePointerDown}
      onPointerEnter={(ev) => {
        if (ev.pointerType === "mouse") onMouseEnter(item.id);
      }}
      onPointerLeave={(ev) => {
        if (ev.pointerType === "mouse") onMouseLeave(item.id);
      }}
    >
      {item.icon && (
        <span className="floatmenu-edge-smart-item-icon" aria-hidden="true">
          {item.icon}
        </span>
      )}
      <span className="floatmenu-edge-smart-item-name">{item.name}</span>
      {hasSub && (
        <span
          className={classNames(
            "floatmenu-edge-smart-chevron",
            submenuDir === "left" && "floatmenu-edge-smart-chevron-flip"
          )}
          aria-hidden="true"
        >
          <ChevronRight className="size-3.5" />
        </span>
      )}
      {canShowSubMenu && (
        <div
          className={classNames(
            "floatmenu-edge-smart-submenu",
            submenuDir === "left"
              ? "floatmenu-edge-smart-submenu-left"
              : "floatmenu-edge-smart-submenu-right"
          )}
          style={{ width: `${Math.max(160, width - 20)}px` }}
        >
          <MenuList
            disableAnimation
            disableHeader
            isSubMenu
            items={subItems}
            open={open}
            parentPath={fullPath}
            onSelect={onSelect}
          />
        </div>
      )}
    </li>
  );
});

const MenuList = memo(function MenuList({
  items,
  open,
  onClose,
  closeImmediate = false,
  onRender,
  disableHeader = false,
  disableAnimation = false,
  isSubMenu = false,
  onSelect,
  headRef,
  parentPath = "",
}: MenuViewProps) {
  const [internalItems, setInternalItems] = useState<InternalMenuItemProps[]>(
    () => items.map((item) => ({ ...item, id: item.id ?? nanoid(), selected: false }))
  );

  useEffect(() => {
    setInternalItems(
      items.map((item) => ({ ...item, id: item.id ?? nanoid(), selected: false }))
    );
  }, [items]);

  const outerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const activeIdxRef = useRef<number>(-1);
  const { theme, closeOnClickOutside } = useContext(MenuContext);

  // 测量菜单真实尺寸（无 500ms 延迟，确保首开即正确翻转）
  useLayoutEffect(() => {
    const outer = outerRef.current;
    if (!outer || isSubMenu) return;
    const h = outer.offsetHeight;
    const w = outer.offsetWidth;
    if (h > 0 && w > 0) {
      onRender?.(h, w);
    }
  }, [internalItems.length, disableHeader, isSubMenu, onRender, open]);

  // 点击外部关闭（无条件调用 hook）
  useEffect(() => {
    if (!closeOnClickOutside || !open || isSubMenu) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        outerRef.current?.contains(target) ||
        headRef?.current?.contains(target)
      ) {
        return;
      }
      onClose?.();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [closeOnClickOutside, open, isSubMenu, onClose, headRef]);

  // Esc 与方向键导航（仅菜单打开时监听）
  useEffect(() => {
    if (!open || isSubMenu) return;
    activeIdxRef.current = -1;
    const handleKeyDown = (ev: globalThis.KeyboardEvent) => {
      if (ev.key === "Escape") {
        ev.preventDefault();
        onClose?.();
        return;
      }
      if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
        const list = listRef.current;
        if (!list) return;
        const container = outerRef.current?.parentElement?.parentElement;
        if (
          document.activeElement &&
          container &&
          !container.contains(document.activeElement)
        ) {
          return;
        }
        ev.preventDefault();
        let next =
          activeIdxRef.current + (ev.key === "ArrowDown" ? 1 : -1);
        if (next < 0) next = internalItems.length - 1;
        else if (next >= internalItems.length) next = 0;
        activeIdxRef.current = next;
        const el = list.children[next] as HTMLElement | undefined;
        el?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, isSubMenu, internalItems.length, onClose]);

  const style = useMemo(
    () =>
      ({
        "--rc-fltmenu-menu-bg-color": theme.menuBackgroundColor,
        "--rc-fltmenu-menu-item-hover": theme.menuItemHoverColor,
        "--rc-fltmenu-menu-item-hover-text": theme.menuItemHoverTextColor,
        "--rc-fltmenu-menu-item-text": theme.menuItemTextColor,
        "--rc-fltmenu-primary": theme.primary,
        "--rc-fltmenu-secondary": theme.secondary,
      }) as CSSProperties,
    [theme]
  );

  const handleMouseEnter = useCallback((id: string) => {
    setInternalItems((prev) =>
      prev.map((it) => ({ ...it, selected: it.id === id }))
    );
  }, []);

  const handleMouseLeave = useCallback((id: string) => {
    setInternalItems((prev) =>
      prev.map((it) => ({ ...it, selected: it.id === id ? false : it.selected }))
    );
  }, []);

  const handleToggleSubMenu = useCallback((id: string) => {
    setInternalItems((prev) =>
      prev.map((it) => ({
        ...it,
        selected: it.id === id ? !it.selected : false,
      }))
    );
  }, []);

  const handleItemSelect = useCallback(
    (path: string) => {
      onSelect?.(path);
    },
    [onSelect]
  );

  return (
    <div
      ref={outerRef}
      style={style}
      className={classNames(
        "floatmenu-edge-smart-wrapper",
        (disableAnimation || closeImmediate) && "floatmenu-edge-smart-no-anim",
        open
          ? "floatmenu-edge-smart-menu-open"
          : !isSubMenu && "floatmenu-edge-smart-menu-close"
      )}
    >
      {!disableHeader && (
        <div className="floatmenu-edge-smart-toolbar">
          <button
            type="button"
            aria-label="Close menu"
            className="floatmenu-edge-smart-close-btn"
            onPointerDown={(e) => {
              e.stopPropagation();
              onClose?.();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClose?.();
              }
            }}
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}
      <ul ref={listRef} role="menu" className="floatmenu-edge-smart-list">
        {internalItems.map((item) => (
          <MenuItemRow
            key={item.id}
            item={item}
            open={open}
            parentPath={parentPath}
            onSelect={handleItemSelect}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onToggleSubMenu={handleToggleSubMenu}
          />
        ))}
      </ul>
    </div>
  );
});

export function FloatMenu({
  containerRef,
  dimension = 44,
  children,
  shape = "circle",
  items = [],
  startPosition = "top left",
  theme,
  disableHeader = false,
  width = 210,
  onSelect,
  onQuadrantChange,
  startOffset = 16,
  closeOnClickOutside = true,
  autoFlipMenu = true,
  bringMenuToFocus = true,
  pin = false,
}: FloatMenuProps) {
  const finalTheme = useMemo(
    () => ({ ...defaultTheme, ...theme }),
    [theme]
  );

  const [pressedState, setPressedState] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [openMenu, setMenuOpen] = useState<boolean | null>(null);
  const [closeImmediate, setCloseImmediate] = useState(false);
  const [isDragged, setIsDragged] = useState(false);

  const [containerSize, setContainerSize] = useState({ width: 560, height: 380 });
  const [headCoords, setHeadCoords] = useState<{ left: number; top: number }>({
    left: startOffset,
    top: startOffset,
  });
  const [menuDimension, setMenuDimension] = useState<{
    height: number;
    width: number;
  }>({ height: 200, width });

  const headRef = useRef<HTMLDivElement>(null);
  const dragMeta = useRef({
    pointerDown: false,
    dragged: false,
    startX: 0,
    startY: 0,
    originLeft: 0,
    originTop: 0,
  });

  // 监测容器尺寸并按 startPosition 初始化头球位置
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const sync = () => {
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      setContainerSize({ width: cw, height: ch });
      setHeadCoords(
        getInitialCoords(startPosition, cw, ch, dimension, startOffset)
      );
    };
    sync();
    const ro = new ResizeObserver(() => {
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      setContainerSize({ width: cw, height: ch });
      setHeadCoords((prev) => ({
        left: clamp(prev.left, 0, Math.max(0, cw - dimension)),
        top: clamp(prev.top, 0, Math.max(0, ch - dimension)),
      }));
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, [containerRef, startPosition, dimension, startOffset]);

  // 拖拽全局 pointermove/pointerup（仅按下期间激活）
  useEffect(() => {
    if (pin) return;
    const onPointerMove = (e: PointerEvent) => {
      if (!dragMeta.current.pointerDown) return;
      const container = containerRef.current;
      if (!container) return;

      const dx = e.clientX - dragMeta.current.startX;
      const dy = e.clientY - dragMeta.current.startY;
      if (!dragMeta.current.dragged && Math.hypot(dx, dy) < 4) {
        return;
      }

      if (!dragMeta.current.dragged) {
        dragMeta.current.dragged = true;
        setIsDragged(true);
        setCloseImmediate(true);
        setMenuOpen(false);
      }

      const nextLeft = clamp(
        dragMeta.current.originLeft + dx,
        0,
        Math.max(0, container.clientWidth - dimension)
      );
      const nextTop = clamp(
        dragMeta.current.originTop + dy,
        0,
        Math.max(0, container.clientHeight - dimension)
      );
      setHeadCoords({ left: nextLeft, top: nextTop });
    };

    const onPointerUp = () => {
      if (!dragMeta.current.pointerDown) return;
      dragMeta.current.pointerDown = false;
      setPressedState(false);

      if (dragMeta.current.dragged) {
        dragMeta.current.dragged = false;
        setIsDragged(false);
      } else {
        setCloseImmediate(false);
        setMenuOpen((prev) => !prev);
      }
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [containerRef, dimension, pin]);

  const handleHeadPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    setHasInteracted(true);
    setPressedState(true);
    dragMeta.current = {
      pointerDown: true,
      dragged: false,
      startX: e.clientX,
      startY: e.clientY,
      originLeft: headCoords.left,
      originTop: headCoords.top,
    };
  };

  const handleHeadKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      setMenuOpen(false);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setHasInteracted(true);
      setCloseImmediate(false);
      setMenuOpen((prev) => !prev);
    }
  };

  // 自动垂直翻转 + 水平防裁切 + 二级子菜单方向判定
  const layout = useMemo(() => {
    const gap = 12;
    const cw = containerSize.width;
    const ch = containerSize.height;
    const mw = menuDimension.width || width;
    const mh = menuDimension.height || 200;

    const spaceBelow = ch - (headCoords.top + dimension + gap);
    const spaceAbove = headCoords.top - gap;
    const shouldFlipVertical =
      autoFlipMenu && spaceBelow < mh && spaceAbove >= spaceBelow;

    const centeredLeft = Math.round(
      headCoords.left + dimension / 2 - mw / 2
    );

    let finalLeft = centeredLeft;
    let horizontal: "left" | "center" | "right" = "center";

    if (bringMenuToFocus) {
      if (centeredLeft < startOffset) {
        finalLeft = startOffset;
        horizontal = "left";
      } else if (centeredLeft + mw > cw - startOffset) {
        finalLeft = Math.max(startOffset, cw - mw - startOffset);
        horizontal = "right";
      }
    }

    const headCenterX = headCoords.left + dimension / 2;
    const arrowLeft = clamp(headCenterX - finalLeft, 18, mw - 18);

    const subWidth = Math.max(160, mw - 20);
    const submenuDir: "right" | "left" =
      finalLeft + mw + subWidth + 8 > cw ? "left" : "right";

    const verticalPos: CSSProperties = shouldFlipVertical
      ? { bottom: `${Math.max(8, ch - headCoords.top + gap)}px` }
      : { top: `${headCoords.top + dimension + gap}px` };

    return {
      shouldFlipVertical,
      horizontal,
      submenuDir,
      containerStyle: {
        "--rc-fltmenu-menu-bg-color": finalTheme.menuBackgroundColor,
        "--rc-fltmenu-width": `${width}px`,
        "--rc-fltmenu-arrow-left": `${arrowLeft}px`,
        left: `${finalLeft}px`,
        ...verticalPos,
      } as CSSProperties,
    };
  }, [
    containerSize,
    headCoords,
    dimension,
    menuDimension,
    width,
    autoFlipMenu,
    bringMenuToFocus,
    startOffset,
    finalTheme.menuBackgroundColor,
  ]);

  useEffect(() => {
    onQuadrantChange?.({
      vertical: layout.shouldFlipVertical ? "up" : "down",
      horizontal: layout.horizontal,
      submenuDir: layout.submenuDir,
    });
  }, [
    layout.shouldFlipVertical,
    layout.horizontal,
    layout.submenuDir,
    onQuadrantChange,
  ]);

  const handleClose = useCallback(() => {
    setMenuOpen(false);
    setCloseImmediate(false);
  }, []);

  const handleSelection = useCallback(
    (path: string) => {
      onSelect?.(path);
      handleClose();
    },
    [onSelect, handleClose]
  );

  const handleMenuRender = useCallback((h: number, w: number) => {
    setMenuDimension((prev) =>
      prev.height === h && prev.width === w ? prev : { height: h, width: w }
    );
  }, []);

  const headStyle = useMemo(
    () =>
      ({
        "--dimension": `${dimension}px`,
        "--rc-fltmenu-primary": finalTheme.primary,
        left: `${headCoords.left}px`,
        top: `${headCoords.top}px`,
      }) as CSSProperties,
    [dimension, finalTheme.primary, headCoords.left, headCoords.top]
  );

  const contextValue = useMemo<ContextModel>(
    () => ({
      dimension,
      items,
      shape,
      theme: finalTheme,
      disableHeader,
      width,
      closeOnClickOutside,
      submenuDir: layout.submenuDir,
    }),
    [
      dimension,
      items,
      shape,
      finalTheme,
      disableHeader,
      width,
      closeOnClickOutside,
      layout.submenuDir,
    ]
  );

  return (
    <MenuContext.Provider value={contextValue}>
      <div
        ref={headRef}
        role="button"
        tabIndex={0}
        aria-label="Floating menu button"
        aria-expanded={Boolean(openMenu)}
        style={headStyle}
        onPointerDown={handleHeadPointerDown}
        onKeyDown={handleHeadKeyDown}
        className={classNames(
          "floatmenu-edge-smart-head",
          shape === "circle"
            ? "floatmenu-edge-smart-circle"
            : "floatmenu-edge-smart-square",
          isDragged && "floatmenu-edge-smart-is-dragged",
          hasInteracted &&
            (pressedState
              ? "floatmenu-edge-smart-pressed"
              : "floatmenu-edge-smart-released")
        )}
      >
        <span className="floatmenu-edge-smart-icon-container">{children}</span>
      </div>

      <div
        style={layout.containerStyle}
        className={classNames(
          "floatmenu-edge-smart-container",
          openMenu
            ? "floatmenu-edge-smart-container-open"
            : "floatmenu-edge-smart-container-close"
        )}
      >
        {openMenu && (
          <span
            aria-hidden="true"
            className={classNames(
              "floatmenu-edge-smart-arrow",
              layout.shouldFlipVertical
                ? "floatmenu-edge-smart-arrow-up"
                : "floatmenu-edge-smart-arrow-down"
            )}
          />
        )}
        <MenuList
          closeImmediate={closeImmediate}
          disableHeader={disableHeader}
          items={items}
          open={openMenu}
          headRef={headRef}
          onClose={handleClose}
          onRender={handleMenuRender}
          onSelect={handleSelection}
        />
      </div>
    </MenuContext.Provider>
  );
}
