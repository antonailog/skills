// 来源：https://mapcn.dev/blocks/store-locator（AnmolSaini16/mapcn，MIT License）
// 移植说明：约束 SidebarProvider（h-full min-h-0）与 Sidebar（absolute inset-y-0 h-full）至 h-[560px] 迷你应用框内；保留桌面端侧栏折叠触发钮，改用容器内部滚动避免影响候选页整体滚动。

import { useMemo, useState, type CSSProperties } from "react";

import { SidebarInset, SidebarProvider } from "@/ui/sidebar";
import { StoreList } from "./store-list";
import { LocatorMap } from "./locator-map";
import { MAP_CENTER, stores } from "./data";
import "./mapcn-store-locator.css";

export default function MapcnStoreLocatorDemo() {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(stores[0].id);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return stores;
    return stores.filter(
      (store) =>
        store.name.toLowerCase().includes(q) ||
        store.address.toLowerCase().includes(q) ||
        store.neighborhood.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="mapcn-store-locator-root relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <SidebarProvider
        className="h-full min-h-0"
        style={{ "--sidebar-width": "20rem" } as CSSProperties}
      >
        <StoreList
          stores={filtered}
          query={query}
          onQueryChange={setQuery}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />

        <SidebarInset className="h-full min-h-0 overflow-hidden">
          <LocatorMap
            stores={filtered}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onClearSelection={() => setSelectedId(null)}
            center={MAP_CENTER}
          />
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
