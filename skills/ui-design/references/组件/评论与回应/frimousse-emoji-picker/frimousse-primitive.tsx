"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import enData from "emojibase-data/en/data.json";
import enMessages from "emojibase-data/en/messages.json";

export type SkinTone =
  | "none"
  | "light"
  | "medium-light"
  | "medium"
  | "medium-dark"
  | "dark";

export interface Emoji {
  emoji: string;
  label: string;
}

export interface Category {
  label: string;
}

export interface EmojiPickerRootProps extends ComponentProps<"div"> {
  columns?: number;
  locale?: string;
  skinTone?: SkinTone;
  onEmojiSelect?: (emoji: Emoji) => void;
  /** Demo-only helper to preview the built-in Loading state */
  isLoading?: boolean;
}

export interface EmojiPickerListRowProps extends ComponentProps<"div"> {
  children?: ReactNode;
}

export interface EmojiPickerListEmojiProps extends ComponentProps<"button"> {
  emoji: Emoji & { isActive: boolean };
}

export interface EmojiPickerListCategoryHeaderProps
  extends ComponentProps<"div"> {
  category: Category;
}

type RawSkin = { emoji?: string; tone?: number };
type RawEmoji = {
  label?: string;
  hexcode?: string;
  emoji?: string;
  tags?: string[];
  group?: number;
  order?: number;
  version?: number;
  skins?: RawSkin[];
};

type ParsedEmoji = {
  id: string;
  emoji: string;
  label: string;
  labelLower: string;
  searchText: string;
  group: number;
  skins?: Record<number, string>;
};

const SKIN_TONES: SkinTone[] = [
  "none",
  "light",
  "medium-light",
  "medium",
  "medium-dark",
  "dark",
];

const SKIN_TONE_INDEX: Record<SkinTone, number> = {
  none: 0,
  light: 1,
  "medium-light": 2,
  medium: 3,
  "medium-dark": 4,
  dark: 5,
};

const SKIN_TONE_GLYPH: Record<SkinTone, string> = {
  none: "✋",
  light: "✋🏻",
  "medium-light": "✋🏼",
  medium: "✋🏽",
  "medium-dark": "✋🏾",
  dark: "✋🏿",
};

const GROUP_LABELS: Record<number, string> = (() => {
  const map: Record<number, string> = {
    0: "Smileys & emotion",
    1: "People & body",
    3: "Animals & nature",
    4: "Food & drink",
    5: "Travel & places",
    6: "Activities",
    7: "Objects",
    8: "Symbols",
    9: "Flags",
  };
  const groups = (enMessages as { groups?: Array<{ order: number; message: string }> })
    .groups;
  if (Array.isArray(groups)) {
    for (const g of groups) {
      if (typeof g.order === "number" && typeof g.message === "string") {
        map[g.order] =
          g.message.charAt(0).toUpperCase() + g.message.slice(1);
      }
    }
  }
  return map;
})();

const GROUP_ORDER = [0, 1, 3, 4, 5, 6, 7, 8, 9];

let cachedEmojis: ParsedEmoji[] | null = null;
function getParsedEmojis(): ParsedEmoji[] {
  if (cachedEmojis) return cachedEmojis;
  const list: Array<ParsedEmoji & { order: number }> = [];
  for (const item of enData as RawEmoji[]) {
    if (
      typeof item.group !== "number" ||
      item.group === 2 ||
      typeof item.emoji !== "string" ||
      typeof item.hexcode !== "string" ||
      (typeof item.version === "number" && item.version > 15.1)
    ) {
      continue;
    }
    let skins: Record<number, string> | undefined;
    if (Array.isArray(item.skins)) {
      const m: Record<number, string> = {};
      for (const s of item.skins) {
        if (typeof s.tone === "number" && typeof s.emoji === "string") {
          m[s.tone] = s.emoji;
        }
      }
      if (Object.keys(m).length >= 5) skins = m;
    }
    const label = typeof item.label === "string" ? item.label : "";
    const labelLower = label.toLowerCase();
    const tags = Array.isArray(item.tags) ? item.tags.join(" ") : "";
    list.push({
      id: item.hexcode,
      emoji: item.emoji,
      label,
      labelLower,
      searchText: `${labelLower} ${tags.toLowerCase()}`,
      group: item.group,
      order: typeof item.order === "number" ? item.order : 99999,
      skins,
    });
  }
  list.sort((a, b) => a.order - b.order);
  cachedEmojis = list.map(({ order: _o, ...rest }) => rest);
  return cachedEmojis;
}

type CategoryGroup = {
  id: string;
  label: string;
  rows: Emoji[][];
};

type PickerCtx = {
  columns: number;
  search: string;
  setSearch: (v: string) => void;
  skinTone: SkinTone;
  cycleSkinTone: () => void;
  groups: CategoryGroup[];
  flatRows: Array<{ groupIdx: number; rowIdx: number; emojis: Emoji[] }>;
  activePos: { row: number; col: number } | null;
  setActivePos: (pos: { row: number; col: number } | null) => void;
  activeEmoji: Emoji | undefined;
  selectEmoji: (emoji: Emoji) => void;
  isLoading: boolean;
  isEmpty: boolean;
  viewportRef: React.RefObject<HTMLDivElement | null>;
  scrollTop: number;
  setScrollTop: (top: number) => void;
};

const FrimousseContext = createContext<PickerCtx | null>(null);

function useFrimousse() {
  const ctx = useContext(FrimousseContext);
  if (!ctx) throw new Error("Must be used within EmojiPicker.Root");
  return ctx;
}

function Root({
  columns = 9,
  skinTone: controlledSkinTone,
  onEmojiSelect,
  isLoading = false,
  className,
  style,
  children,
  ...props
}: EmojiPickerRootProps) {
  const [search, setSearchState] = useState("");
  const [internalTone, setInternalTone] = useState<SkinTone>(
    controlledSkinTone ?? "none",
  );
  const skinTone = controlledSkinTone ?? internalTone;
  const [activePos, setActivePos] = useState<{ row: number; col: number } | null>(
    null,
  );
  const [scrollTop, setScrollTop] = useState(0);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const toneIdx = SKIN_TONE_INDEX[skinTone];

  const { groups, flatRows } = useMemo(() => {
    const all = getParsedEmojis();
    const q = search.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    const resolveGlyph = (e: ParsedEmoji): Emoji => ({
      emoji: (toneIdx > 0 && e.skins?.[toneIdx]) || e.emoji,
      label: e.label,
    });

    const outGroups: CategoryGroup[] = [];
    const outFlat: Array<{ groupIdx: number; rowIdx: number; emojis: Emoji[] }> =
      [];

    if (tokens.length > 0) {
      const matched = all
        .filter((e) => tokens.every((t) => e.searchText.includes(t)))
        .sort((a, b) => {
          const score = (e: ParsedEmoji) =>
            e.labelLower === q
              ? 3
              : e.labelLower.startsWith(q)
                ? 2
                : e.labelLower.includes(q)
                  ? 1
                  : 0;
          return score(b) - score(a);
        })
        .map(resolveGlyph);
      if (matched.length > 0) {
        const rows: Emoji[][] = [];
        for (let i = 0; i < matched.length; i += columns) {
          const slice = matched.slice(i, i + columns);
          outFlat.push({ groupIdx: 0, rowIdx: rows.length, emojis: slice });
          rows.push(slice);
        }
        outGroups.push({ id: "search", label: "Search results", rows });
      }
    } else {
      const byGroup = new Map<number, Emoji[]>();
      for (const e of all) {
        const arr = byGroup.get(e.group);
        const resolved = resolveGlyph(e);
        if (arr) arr.push(resolved);
        else byGroup.set(e.group, [resolved]);
      }
      for (const gid of GROUP_ORDER) {
        const items = byGroup.get(gid);
        if (!items?.length) continue;
        const gIdx = outGroups.length;
        const rows: Emoji[][] = [];
        for (let i = 0; i < items.length; i += columns) {
          const slice = items.slice(i, i + columns);
          outFlat.push({ groupIdx: gIdx, rowIdx: rows.length, emojis: slice });
          rows.push(slice);
        }
        outGroups.push({
          id: String(gid),
          label: GROUP_LABELS[gid] ?? "Emoji",
          rows,
        });
      }
    }
    return { groups: outGroups, flatRows: outFlat };
  }, [search, columns, toneIdx]);

  const setSearch = useCallback((v: string) => {
    setSearchState(v);
    setActivePos(null);
    if (viewportRef.current) {
      viewportRef.current.scrollTop = 0;
      setScrollTop(0);
    }
  }, []);

  const cycleSkinTone = useCallback(() => {
    setInternalTone((prev) => {
      const idx = SKIN_TONES.indexOf(prev);
      return SKIN_TONES[(idx + 1) % SKIN_TONES.length]!;
    });
  }, []);

  const activeEmoji = useMemo(() => {
    if (!activePos) return undefined;
    return flatRows[activePos.row]?.emojis[activePos.col];
  }, [activePos, flatRows]);

  const selectEmoji = useCallback(
    (emoji: Emoji) => {
      onEmojiSelect?.(emoji);
    },
    [onEmojiSelect],
  );

  const viewportWidth = columns * 32 + 12;

  return (
    <FrimousseContext.Provider
      value={{
        columns,
        search,
        setSearch,
        skinTone,
        cycleSkinTone,
        groups,
        flatRows,
        activePos,
        setActivePos,
        activeEmoji,
        selectEmoji,
        isLoading,
        isEmpty: !isLoading && flatRows.length === 0,
        viewportRef,
        scrollTop,
        setScrollTop,
      }}
    >
      <div
        frimousse-root=""
        className={className}
        style={
          {
            "--frimousse-list-columns": columns,
            "--frimousse-viewport-width": `${viewportWidth}px`,
            ...style,
          } as CSSProperties
        }
        {...props}
      >
        {children}
      </div>
    </FrimousseContext.Provider>
  );
}

function Search({
  placeholder = "Search…",
  onChange,
  onKeyDown,
  ...props
}: ComponentProps<"input">) {
  const { search, setSearch, flatRows, activePos, setActivePos, selectEmoji } =
    useFrimousse();

  return (
    <input
      type="search"
      role="combobox"
      aria-expanded="true"
      aria-label="Search emoji"
      placeholder={placeholder}
      value={search}
      onChange={(e) => {
        onChange?.(e);
        setSearch(e.target.value);
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented || flatRows.length === 0) return;
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setActivePos(
            activePos
              ? {
                  row: Math.min(activePos.row + 1, flatRows.length - 1),
                  col: Math.min(
                    activePos.col,
                    flatRows[Math.min(activePos.row + 1, flatRows.length - 1)]!
                      .emojis.length - 1,
                  ),
                }
              : { row: 0, col: 0 },
          );
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          if (!activePos || activePos.row === 0) setActivePos(null);
          else {
            const nextRow = activePos.row - 1;
            setActivePos({
              row: nextRow,
              col: Math.min(
                activePos.col,
                flatRows[nextRow]!.emojis.length - 1,
              ),
            });
          }
        } else if (e.key === "ArrowRight" && activePos) {
          e.preventDefault();
          const rowLen = flatRows[activePos.row]!.emojis.length;
          if (activePos.col + 1 < rowLen) {
            setActivePos({ row: activePos.row, col: activePos.col + 1 });
          } else if (activePos.row + 1 < flatRows.length) {
            setActivePos({ row: activePos.row + 1, col: 0 });
          }
        } else if (e.key === "ArrowLeft" && activePos) {
          e.preventDefault();
          if (activePos.col > 0) {
            setActivePos({ row: activePos.row, col: activePos.col - 1 });
          } else if (activePos.row > 0) {
            const prevRow = activePos.row - 1;
            setActivePos({
              row: prevRow,
              col: flatRows[prevRow]!.emojis.length - 1,
            });
          }
        } else if (e.key === "Enter" && activePos) {
          const picked = flatRows[activePos.row]?.emojis[activePos.col];
          if (picked) {
            e.preventDefault();
            selectEmoji(picked);
          }
        }
      }}
      {...props}
    />
  );
}

function Viewport({ className, style, children, ...props }: ComponentProps<"div">) {
  const { viewportRef, setScrollTop } = useFrimousse();
  return (
    <div
      ref={viewportRef}
      frimousse-viewport=""
      className={className}
      style={{ overflowY: "auto", ...style }}
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
      {...props}
    >
      {children}
    </div>
  );
}

function Loading({ children, ...props }: ComponentProps<"div">) {
  const { isLoading } = useFrimousse();
  if (!isLoading) return null;
  return (
    <div role="status" {...props}>
      {children}
    </div>
  );
}

function Empty({ children, ...props }: ComponentProps<"div">) {
  const { isEmpty } = useFrimousse();
  if (!isEmpty) return null;
  return (
    <div role="status" {...props}>
      {children}
    </div>
  );
}

const HEADER_H = 34;
const ROW_H = 32;
const VIEWPORT_H = 300;
const OVERSCAN_PX = 240;

function List({
  className,
  components,
  ...props
}: ComponentProps<"div"> & {
  components?: {
    Row?: React.ComponentType<EmojiPickerListRowProps>;
    Emoji?: React.ComponentType<EmojiPickerListEmojiProps>;
    CategoryHeader?: React.ComponentType<EmojiPickerListCategoryHeaderProps>;
  };
}) {
  const {
    groups,
    isLoading,
    isEmpty,
    activePos,
    setActivePos,
    selectEmoji,
    scrollTop,
    viewportRef,
  } = useFrimousse();

  const [viewportH, setViewportH] = useState(VIEWPORT_H);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const h = el.clientHeight;
    if (h > 0) setViewportH(h);
  }, [viewportRef]);

  const sections = useMemo(() => {
    let top = 0;
    let flatOffset = 0;
    return groups.map((group) => {
      const startTop = top;
      const height = HEADER_H + group.rows.length * ROW_H;
      const startFlat = flatOffset;
      top += height;
      flatOffset += group.rows.length;
      return { group, top: startTop, height, startFlat };
    });
  }, [groups]);

  if (isLoading || isEmpty) return null;

  const totalHeight =
    sections.length > 0
      ? sections[sections.length - 1]!.top +
        sections[sections.length - 1]!.height
      : 0;

  const minY = Math.max(0, scrollTop - OVERSCAN_PX);
  const maxY = scrollTop + viewportH + OVERSCAN_PX;

  const RowComp = components?.Row ?? (({ children, ...p }) => <div {...p}>{children}</div>);
  const EmojiComp =
    components?.Emoji ??
    (({ emoji, ...p }) => <button {...p}>{emoji.emoji}</button>);
  const HeaderComp =
    components?.CategoryHeader ??
    (({ category, ...p }) => <div {...p}>{category.label}</div>);

  return (
    <div
      role="grid"
      className={className}
      style={{ position: "relative", height: totalHeight }}
      {...props}
    >
      {sections.map((sec) => {
        const secBottom = sec.top + sec.height;
        if (secBottom < minY || sec.top > maxY) return null;

        const firstRow = Math.max(
          0,
          Math.floor((minY - sec.top - HEADER_H) / ROW_H),
        );
        const lastRow = Math.min(
          sec.group.rows.length - 1,
          Math.ceil((maxY - sec.top - HEADER_H) / ROW_H),
        );

        return (
          <div
            key={sec.group.id}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: sec.top,
              height: sec.height,
            }}
          >
            <HeaderComp
              category={{ label: sec.group.label }}
              style={{ position: "sticky", top: 0, zIndex: 1 }}
            />
            {sec.group.rows.slice(firstRow, lastRow + 1).map((rowEmojis, i) => {
              const localRow = firstRow + i;
              const flatRow = sec.startFlat + localRow;
              return (
                <RowComp
                  key={localRow}
                  role="row"
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: HEADER_H + localRow * ROW_H,
                    display: "flex",
                    height: ROW_H,
                  }}
                >
                  {rowEmojis.map((emoji, col) => {
                    const isActive =
                      activePos?.row === flatRow && activePos?.col === col;
                    return (
                      <EmojiComp
                        key={`${emoji.label}-${col}`}
                        type="button"
                        aria-label={emoji.label}
                        data-active={isActive ? "" : undefined}
                        emoji={{ ...emoji, isActive }}
                        onPointerEnter={() =>
                          setActivePos({ row: flatRow, col })
                        }
                        onClick={() => selectEmoji(emoji)}
                      />
                    );
                  })}
                </RowComp>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function ActiveEmoji({
  children,
}: {
  children: (state: { emoji: Emoji | undefined }) => ReactNode;
}) {
  const { activeEmoji } = useFrimousse();
  return <>{children({ emoji: activeEmoji })}</>;
}

function SkinToneSelector({
  onClick,
  ...props
}: ComponentProps<"button">) {
  const { skinTone, cycleSkinTone } = useFrimousse();
  return (
    <button
      type="button"
      aria-label={`Skin tone: ${skinTone}`}
      onClick={(e) => {
        onClick?.(e);
        cycleSkinTone();
      }}
      {...props}
    >
      {SKIN_TONE_GLYPH[skinTone]}
    </button>
  );
}

export const EmojiPicker = {
  Root,
  Search,
  Viewport,
  Loading,
  Empty,
  List,
  ActiveEmoji,
  SkinToneSelector,
};
