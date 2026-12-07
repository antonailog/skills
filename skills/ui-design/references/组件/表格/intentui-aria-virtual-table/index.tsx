// 来源：https://intentui.com/docs/components/collections/table (intentui/intentui table + table-virtualizer-example + table-drag-example) | 许可证：MIT
// 移植说明：基于 react-aria-components 完整移植 Table、Virtualizer + TableLayout（2,000 行虚拟滚动 + 列排序 + 多选）与 useDragAndDrop（行拖拽重排）及空态插画；因未安装 tailwindcss-react-aria-components 插件，将其自定义状态变体等价替换为 Tailwind v4 原生 data-[...] 选择器。

import { useMemo, useState } from "react";
import { StarIcon } from "@heroicons/react/24/solid";
import {
  Table as TablePrimitive,
  type SortDescriptor,
} from "react-aria-components/Table";
import {
  DropIndicator,
  useDragAndDrop,
} from "react-aria-components/useDragAndDrop";
import { useListData } from "react-aria-components/useListData";
import { TableLayout, Virtualizer } from "react-aria-components/Virtualizer";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "./aria-table";

interface ProductItem {
  id: number;
  name: string;
  category: string;
  brand: string;
  priceNum: number;
  price: string;
  stock: number;
}

const categories = ["Electronics", "Computers", "Accessories", "Wearables"];
const brands = ["Apple", "Samsung", "Dell", "Sony"];

const virtualItems: ProductItem[] = Array.from({ length: 2000 }, (_, index) => {
  const priceNum = 49 + (index % 950);
  return {
    id: index + 1,
    name: `Product ${index + 1}`,
    category: categories[index % categories.length],
    brand: brands[index % brands.length],
    priceNum,
    price: `$${priceNum.toFixed(2)}`,
    stock: 10 + ((index * 7) % 191),
  };
});

interface MovieItem {
  id: string;
  name: string;
  genre: string;
  releaseYear: number;
  director: string;
  rating: number;
}

const initialMovies: MovieItem[] = [
  {
    id: "1",
    name: "The Matrix",
    genre: "Sci-Fi",
    releaseYear: 1999,
    director: "Wachowskis",
    rating: 8.7,
  },
  {
    id: "2",
    name: "Inception",
    genre: "Sci-Fi",
    releaseYear: 2010,
    director: "Christopher Nolan",
    rating: 8.8,
  },
  {
    id: "3",
    name: "The Godfather",
    genre: "Crime",
    releaseYear: 1972,
    director: "Francis Ford Coppola",
    rating: 9.2,
  },
  {
    id: "4",
    name: "Pulp Fiction",
    genre: "Crime",
    releaseYear: 1994,
    director: "Quentin Tarantino",
    rating: 8.9,
  },
  {
    id: "5",
    name: "The Dark Knight",
    genre: "Action",
    releaseYear: 2008,
    director: "Christopher Nolan",
    rating: 9.0,
  },
  {
    id: "6",
    name: "Fight Club",
    genre: "Drama",
    releaseYear: 1999,
    director: "David Fincher",
    rating: 8.8,
  },
  {
    id: "7",
    name: "Forrest Gump",
    genre: "Drama",
    releaseYear: 1994,
    director: "Robert Zemeckis",
    rating: 8.8,
  },
];

function VirtualizedTablePanel() {
  const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
    column: "id",
    direction: "ascending",
  });

  const sortedItems = useMemo(() => {
    const col = String(sortDescriptor.column ?? "id");
    const dir = sortDescriptor.direction === "descending" ? -1 : 1;
    return [...virtualItems].sort((a, b) => {
      if (col === "id") return (a.id - b.id) * dir;
      if (col === "price") return (a.priceNum - b.priceNum) * dir;
      if (col === "stock") return (a.stock - b.stock) * dir;
      const av = String(a[col as keyof ProductItem] ?? "");
      const bv = String(b[col as keyof ProductItem] ?? "");
      return av.localeCompare(bv) * dir;
    });
  }, [sortDescriptor]);

  return (
    <Virtualizer layout={TableLayout} layoutOptions={{ rowHeight: 41 }}>
      <TablePrimitive
        aria-label="Virtualized products"
        selectionMode="multiple"
        sortDescriptor={sortDescriptor}
        onSortChange={setSortDescriptor}
        className="block h-[446px] w-full min-w-full overflow-auto whitespace-nowrap rounded-lg border text-sm/6 outline-hidden [--gutter:1rem] [--gutter-y:--spacing(2)] [--table-selected-background:var(--color-secondary)]/50 [&_[data-slot=table-cell]]:flex [&_[data-slot=table-cell]]:h-full [&_[data-slot=table-cell]]:items-center [&_[data-slot=table-column]]:flex [&_[data-slot=table-column]]:h-full [&_[data-slot=table-column]]:items-center"
      >
        <TableHeader
          style={{
            width: "100%",
            height: "100%",
            backgroundColor: "var(--color-muted)",
          }}
        >
          <TableColumn
            id="id"
            width={68}
            minWidth={68}
            allowsSorting
            style={{ width: 68 }}
          >
            #
          </TableColumn>
          <TableColumn id="name" width="2fr" minWidth={160} isRowHeader allowsSorting>
            Name
          </TableColumn>
          <TableColumn id="category" width="2fr" minWidth={140} allowsSorting>
            Category
          </TableColumn>
          <TableColumn id="brand" width="1fr" minWidth={110} allowsSorting>
            Brand
          </TableColumn>
          <TableColumn id="price" width="1fr" minWidth={100} allowsSorting>
            Price
          </TableColumn>
          <TableColumn id="stock" width="1fr" minWidth={90} allowsSorting>
            Stock
          </TableColumn>
        </TableHeader>
        <TableBody items={sortedItems}>
          {(item) => (
            <TableRow id={item.id} className="h-full w-[inherit]">
              <TableCell>{item.id}</TableCell>
              <TableCell>{item.name}</TableCell>
              <TableCell>{item.category}</TableCell>
              <TableCell>{item.brand}</TableCell>
              <TableCell>{item.price}</TableCell>
              <TableCell>{item.stock}</TableCell>
            </TableRow>
          )}
        </TableBody>
      </TablePrimitive>
    </Virtualizer>
  );
}

function DraggableTablePanel() {
  const list = useListData<MovieItem>({
    initialItems: initialMovies,
  });

  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) =>
      [...keys].map((key) => ({
        "text/plain": list.getItem(key)?.name ?? "",
      })),
    onReorder(e) {
      if (e.target.dropPosition === "before") {
        list.moveBefore(e.target.key, e.keys);
      } else if (e.target.dropPosition === "after") {
        list.moveAfter(e.target.key, e.keys);
      }
    },
    renderDropIndicator(target) {
      return (
        <DropIndicator
          target={target}
          className="outline-1 outline-primary data-[drop-target]:outline-2"
        />
      );
    },
  });

  return (
    <div className="mx-auto w-full max-w-5xl rounded-lg border bg-card p-4">
      <Table
        aria-label="Movies"
        selectionMode="multiple"
        dragAndDropHooks={dragAndDropHooks}
      >
        <TableHeader>
          <TableColumn>#</TableColumn>
          <TableColumn isRowHeader>Name</TableColumn>
          <TableColumn>Genre</TableColumn>
          <TableColumn>Release</TableColumn>
          <TableColumn>Rating</TableColumn>
        </TableHeader>
        <TableBody items={list.items}>
          {(item) => (
            <TableRow id={item.id}>
              <TableCell>{item.id}</TableCell>
              <TableCell className="font-medium">{item.name}</TableCell>
              <TableCell>{item.genre}</TableCell>
              <TableCell>{item.releaseYear}</TableCell>
              <TableCell>
                <div className="flex items-center gap-x-2">
                  <StarIcon className="size-3.5 text-amber-500" />
                  <span className="tabular-nums">{item.rating}</span>
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function EmptyTablePanel() {
  return (
    <div className="mx-auto w-full max-w-5xl rounded-lg border bg-card p-4">
      <Table aria-label="Empty table">
        <TableHeader>
          <TableColumn isRowHeader>Name</TableColumn>
          <TableColumn>Category</TableColumn>
          <TableColumn>Brand</TableColumn>
          <TableColumn>Price</TableColumn>
          <TableColumn>Stock</TableColumn>
        </TableHeader>
        <TableBody items={[] as ProductItem[]}>
          {(item) => (
            <TableRow id={item.id}>
              <TableCell>{item.name}</TableCell>
              <TableCell>{item.category}</TableCell>
              <TableCell>{item.brand}</TableCell>
              <TableCell>{item.price}</TableCell>
              <TableCell>{item.stock}</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

const VARIANTS = [
  { key: "virtualized", label: "2,000 行虚拟滚动 + 排序" },
  { key: "drag", label: "拖拽重排行" },
  { key: "empty", label: "空态插画" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function IntentUiAriaVirtualTableDemo() {
  const [variant, setVariant] = useState<Variant>("virtualized");

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/20 px-6 py-3">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <span className="text-xs text-muted-foreground">
          {variant === "virtualized" &&
            "React Aria Virtualizer · 支持方向键导航、Space 勾选与列头排序"}
          {variant === "drag" && "拖动行首六点手柄重排电影顺序"}
          {variant === "empty" && "Intent UI 原生 SVG 同心圆空状态"}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {variant === "virtualized" && <VirtualizedTablePanel />}
        {variant === "drag" && <DraggableTablePanel />}
        {variant === "empty" && <EmptyTablePanel />}
      </div>
    </div>
  );
}
