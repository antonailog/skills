// 来源: https://coss.com/origin/tree (comp-572 + tree) | 许可证: MIT（origin-space/originui 仓库 LICENSE）
// 移植调整: 将 cn 与 Input 指向 @/lib/utils 和 @/ui/input；保留搜索前展开快照并在清空搜索后精准还原用户原展开状态；隐藏 WebKit 原生 search 清除按钮避免与自定义 CircleXIcon 重叠。

"use client";

import {
  expandAllFeature,
  hotkeysCoreFeature,
  searchFeature,
  selectionFeature,
  syncDataLoaderFeature,
  type TreeState,
} from "@headless-tree/core";
import { useTree } from "@headless-tree/react";
import {
  CircleXIcon,
  FilterIcon,
  FolderIcon,
  FolderOpenIcon,
} from "lucide-react";
import type React from "react";
import { useEffect, useRef, useState } from "react";

import { Input } from "@/ui/input";
import { Tree, TreeItem, TreeItemLabel } from "./tree";

interface Item {
  name: string;
  children?: string[];
}

const items: Record<string, Item> = {
  apis: { name: "APIs" },
  backend: { children: ["apis", "infrastructure"], name: "Backend" },
  company: {
    children: ["engineering", "marketing", "operations"],
    name: "Company",
  },
  components: { name: "Components" },
  content: { name: "Content" },
  "design-system": {
    children: ["components", "tokens", "guidelines"],
    name: "Design System",
  },
  engineering: {
    children: ["frontend", "backend", "platform-team"],
    name: "Engineering",
  },
  finance: { name: "Finance" },
  frontend: { children: ["design-system", "web-platform"], name: "Frontend" },
  guidelines: { name: "Guidelines" },
  hr: { name: "HR" },
  infrastructure: { name: "Infrastructure" },
  marketing: { children: ["content", "seo"], name: "Marketing" },
  operations: { children: ["hr", "finance"], name: "Operations" },
  "platform-team": { name: "Platform Team" },
  seo: { name: "SEO" },
  tokens: { name: "Tokens" },
  "web-platform": { name: "Web Platform" },
};

const indent = 20;
const initialExpandedItems = ["engineering", "frontend", "design-system"];

export default function OriginUISearchFilterTreeDemo() {
  const [state, setState] = useState<Partial<TreeState<Item>>>({
    expandedItems: initialExpandedItems,
  });
  const [searchValue, setSearchValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const preSearchExpandedRef = useRef<string[]>(initialExpandedItems);
  const wasSearchingRef = useRef(false);

  const tree = useTree<Item>({
    dataLoader: {
      getChildren: (itemId) => items[itemId]?.children ?? [],
      getItem: (itemId) => items[itemId],
    },
    features: [
      syncDataLoaderFeature,
      hotkeysCoreFeature,
      selectionFeature,
      searchFeature,
      expandAllFeature,
    ],
    getItemName: (item) => item.getItemData().name,
    indent,
    initialState: {
      expandedItems: initialExpandedItems,
    },
    isItemFolder: (item) => (item.getItemData()?.children?.length ?? 0) > 0,
    rootItemId: "company",
    setState,
    state,
  });

  const [filteredItems, setFilteredItems] = useState<string[]>([]);

  const applyTreeSearch = (value: string) => {
    const searchProps = tree.getSearchInputElementProps();
    if (searchProps.onChange) {
      const syntheticEvent = {
        target: { value },
      } as React.ChangeEvent<HTMLInputElement>;
      searchProps.onChange(syntheticEvent);
    }
  };

  const restoreExpandedState = () => {
    const snapshot = preSearchExpandedRef.current;
    wasSearchingRef.current = false;
    setState((prevState) => ({
      ...prevState,
      expandedItems: snapshot,
    }));
    setFilteredItems([]);
  };

  const handleClearSearch = () => {
    setSearchValue("");
    applyTreeSearch("");
    restoreExpandedState();

    if (inputRef.current) {
      inputRef.current.focus();
      inputRef.current.value = "";
    }
  };

  const shouldShowItem = (itemId: string) => {
    if (!searchValue || searchValue.length === 0) return true;
    return filteredItems.includes(itemId);
  };

  useEffect(() => {
    if (!searchValue || searchValue.length === 0) {
      setFilteredItems([]);
      return;
    }

    const allItems = tree.getItems();

    const directMatches = allItems
      .filter((item) => {
        const name = item.getItemName().toLowerCase();
        return name.includes(searchValue.toLowerCase());
      })
      .map((item) => item.getId());

    const parentIds = new Set<string>();
    for (const matchId of directMatches) {
      let item = allItems.find((i) => i.getId() === matchId);

      while (item?.getParent?.()) {
        const parent = item.getParent();
        if (parent) {
          parentIds.add(parent.getId());
          item = parent;
        } else {
          break;
        }
      }
    }

    const childrenIds = new Set<string>();
    for (const matchId of directMatches) {
      const item = allItems.find((i) => i.getId() === matchId);

      if (item?.isFolder()) {
        const getDescendants = (itemId: string) => {
          const children = items[itemId]?.children || [];

          for (const childId of children) {
            childrenIds.add(childId);

            if (items[childId]?.children?.length) {
              getDescendants(childId);
            }
          }
        };

        getDescendants(item.getId());
      }
    }

    setFilteredItems([
      ...directMatches,
      ...Array.from(parentIds),
      ...Array.from(childrenIds),
    ]);

    const folderIdsToExpand = allItems
      .filter((item) => item.isFolder())
      .map((item) => item.getId());

    setState((prevState) => {
      const current = prevState.expandedItems ?? [];
      const next = [...new Set([...current, ...folderIdsToExpand])];
      if (next.length === current.length) return prevState;
      return {
        ...prevState,
        expandedItems: next,
      };
    });
  }, [searchValue, tree]);

  return (
    <div className="w-full max-w-sm rounded-xl border bg-background p-4 shadow-xs">
      <div className="flex h-full flex-col gap-2 *:nth-2:grow">
        <div className="relative">
          <Input
            className="peer ps-9 pe-9 [&::-webkit-search-cancel-button]:appearance-none"
            onBlur={(e) => {
              e.preventDefault();
              if (searchValue && searchValue.length > 0) {
                applyTreeSearch(searchValue);
              }
            }}
            onChange={(e) => {
              const value = e.target.value;
              if (value.length > 0 && !wasSearchingRef.current) {
                preSearchExpandedRef.current =
                  tree.getState().expandedItems ?? initialExpandedItems;
                wasSearchingRef.current = true;
              }
              setSearchValue(value);
              applyTreeSearch(value);

              if (value.length > 0) {
                tree.expandAll();
              } else {
                restoreExpandedState();
              }
            }}
            placeholder="Filter items..."
            ref={inputRef}
            type="search"
            value={searchValue}
          />
          <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-muted-foreground/80 peer-disabled:opacity-50">
            <FilterIcon aria-hidden="true" className="size-4" />
          </div>
          {searchValue && (
            <button
              aria-label="Clear search"
              className="absolute inset-y-0 end-0 flex h-full w-9 cursor-pointer items-center justify-center rounded-e-md text-muted-foreground/80 outline-none transition-[color,box-shadow] hover:text-foreground focus:z-10 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
              onClick={handleClearSearch}
              type="button"
            >
              <CircleXIcon aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>

        <Tree indent={indent} tree={tree}>
          {searchValue && filteredItems.length === 0 ? (
            <p className="px-3 py-4 text-center text-sm text-muted-foreground">
              No items found for &ldquo;{searchValue}&rdquo;
            </p>
          ) : (
            tree.getItems().map((item) => {
              const isVisible = shouldShowItem(item.getId());

              return (
                <TreeItem
                  className="data-[visible=false]:hidden"
                  data-visible={isVisible || !searchValue}
                  item={item}
                  key={item.getId()}
                >
                  <TreeItemLabel>
                    <span className="flex items-center gap-2">
                      {item.isFolder() &&
                        (item.isExpanded() ? (
                          <FolderOpenIcon className="pointer-events-none size-4 text-muted-foreground" />
                        ) : (
                          <FolderIcon className="pointer-events-none size-4 text-muted-foreground" />
                        ))}
                      {item.getItemName()}
                    </span>
                  </TreeItemLabel>
                </TreeItem>
              );
            })
          )}
        </Tree>

        <p
          aria-live="polite"
          className="mt-2 text-muted-foreground text-xs"
          role="region"
        >
          Tree with filtering ∙{" "}
          <a
            className="underline hover:text-foreground"
            href="https://headless-tree.lukasbach.com"
            rel="noopener noreferrer"
            target="_blank"
          >
            API
          </a>
        </p>
      </div>
    </div>
  );
}
