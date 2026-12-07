// 来源：https://coss.com/origin/tabs （origin-space/originui comp-437，MIT License）
// 移植说明：保留 Origin UI 原版 Tabs 样式封装（避免与全局 shadcn tabs 的 after:opacity-0 冲突），复用 @/ui/badge 与 @/ui/scroll-area；顶部用 VariantTabs 切换默认宽度与窄容器横向滚动演示。

import { useState } from "react";
import {
  BoxIcon,
  ChartLine,
  HouseIcon,
  PanelsTopLeftIcon,
  SettingsIcon,
  UsersRoundIcon,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Badge } from "@/ui/badge";
import { ScrollArea, ScrollBar } from "@/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";

const VARIANTS = [
  { key: "default", label: "默认宽度" },
  { key: "narrow", label: "窄容器横向滚动" },
] as const;

type DemoWidth = (typeof VARIANTS)[number]["key"];

const TRIGGER_CLS =
  "after:-mb-1 relative after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 hover:bg-accent hover:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:hover:bg-accent data-[state=active]:after:bg-primary";

export default function OriginTabsBadgeDemo() {
  const [widthMode, setWidthMode] = useState<DemoWidth>("default");

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={widthMode} onChange={setWidthMode} />

      <div
        className={
          widthMode === "narrow"
            ? "w-full max-w-[340px] rounded-xl border bg-background p-4 shadow-xs transition-all"
            : "w-full max-w-[580px] rounded-xl border bg-background p-4 shadow-xs transition-all"
        }
      >
        <Tabs defaultValue="tab-1">
          <ScrollArea>
            <TabsList className="mb-3 h-auto gap-2 rounded-none border-b bg-transparent px-0 py-1 text-foreground">
              <TabsTrigger className={TRIGGER_CLS} value="tab-1">
                <HouseIcon aria-hidden="true" className="-ms-0.5 me-1.5 opacity-60" size={16} />
                Overview
              </TabsTrigger>
              <TabsTrigger className={TRIGGER_CLS} value="tab-2">
                <PanelsTopLeftIcon aria-hidden="true" className="-ms-0.5 me-1.5 opacity-60" size={16} />
                Projects
                <Badge className="ms-1.5 min-w-5 bg-primary/15 px-1" variant="secondary">
                  3
                </Badge>
              </TabsTrigger>
              <TabsTrigger className={TRIGGER_CLS} value="tab-3">
                <BoxIcon aria-hidden="true" className="-ms-0.5 me-1.5 opacity-60" size={16} />
                Packages
                <Badge className="ms-1.5">New</Badge>
              </TabsTrigger>
              <TabsTrigger className={TRIGGER_CLS} value="tab-4">
                <UsersRoundIcon aria-hidden="true" className="-ms-0.5 me-1.5 opacity-60" size={16} />
                Team
              </TabsTrigger>
              <TabsTrigger className={TRIGGER_CLS} value="tab-5">
                <ChartLine aria-hidden="true" className="-ms-0.5 me-1.5 opacity-60" size={16} />
                Insights
              </TabsTrigger>
              <TabsTrigger className={TRIGGER_CLS} value="tab-6">
                <SettingsIcon aria-hidden="true" className="-ms-0.5 me-1.5 opacity-60" size={16} />
                Settings
              </TabsTrigger>
            </TabsList>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
          <TabsContent value="tab-1">
            <p className="pt-1 text-center text-xs text-muted-foreground">Content for Tab 1</p>
          </TabsContent>
          <TabsContent value="tab-2">
            <p className="pt-1 text-center text-xs text-muted-foreground">Content for Tab 2</p>
          </TabsContent>
          <TabsContent value="tab-3">
            <p className="pt-1 text-center text-xs text-muted-foreground">Content for Tab 3</p>
          </TabsContent>
          <TabsContent value="tab-4">
            <p className="pt-1 text-center text-xs text-muted-foreground">Content for Tab 4</p>
          </TabsContent>
          <TabsContent value="tab-5">
            <p className="pt-1 text-center text-xs text-muted-foreground">Content for Tab 5</p>
          </TabsContent>
          <TabsContent value="tab-6">
            <p className="pt-1 text-center text-xs text-muted-foreground">Content for Tab 6</p>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
