// 来源：https://coss.com/origin/navbar （comp-589 / comp-583，https://github.com/cosscom/ui/tree/main/apps/origin/registry/default/components），许可证 MIT
// 移植：comp-589、comp-583 和 navbar-components（logo / notification-menu / user-menu / settings-menu）照抄，Origin 自己那套 ui（avatar、button、breadcrumb、dropdown-menu、navigation-menu、popover、select）复制进 ui/；
// md: / sm: 断点改成按框宽的容器查询，顶部「桌面 / 窄屏」切换演示 589 的汉堡菜单和 583 的「…」折叠；汉堡 popover 是 portal 出去的，去掉了它身上的 md:hidden / md:gap-2；头像图片本地内联。
import { useState } from "react";

import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import Comp583 from "./comp-583";
import Comp589 from "./comp-589";

const COMPS = [
  { key: "589", label: "comp-589 · 两段切换器" },
  { key: "583", label: "comp-583 · 面包屑 + 通知" },
] as const;

const WIDTHS = [
  { key: "desktop", label: "桌面" },
  { key: "mobile", label: "窄屏" },
] as const;

export default function Demo() {
  const [comp, setComp] = useState<string>("589");
  const [w, setW] = useState<string>("desktop");
  const mobile = w === "mobile";
  const Navbar = comp === "589" ? Comp589 : Comp583;

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <VariantTabs items={COMPS} value={comp} onChange={setComp} />
        <VariantTabs items={WIDTHS} value={w} onChange={setW} />
      </div>
      <div
        className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background"
        // 演示里的链接都是 href="#"，拦掉跳转，免得把候选页滚回顶部
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a[href^="#"]')) e.preventDefault();
        }}
      >
        <div className={cn("@container flex h-full flex-col", mobile && "mx-auto w-[390px] border-x")}>
          <Navbar key={comp} />
          <main className="flex flex-1 flex-col gap-4 overflow-hidden p-4 @3xl:p-6">
            <div className="h-7 w-48 rounded-md bg-muted" />
            <div className="grid auto-rows-min gap-4 @3xl:grid-cols-3">
              <div className="aspect-video rounded-xl bg-muted/50" />
              <div className="aspect-video rounded-xl bg-muted/50" />
              <div className="aspect-video rounded-xl bg-muted/50" />
            </div>
            <div className="flex-1 rounded-xl bg-muted/50" />
          </main>
        </div>
      </div>
    </div>
  );
}
