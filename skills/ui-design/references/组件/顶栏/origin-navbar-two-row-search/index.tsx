// 来源：https://coss.com/origin/navbar （comp-584，https://github.com/cosscom/ui/blob/main/apps/origin/registry/default/components/comp-584.tsx），许可证 MIT
// 移植：comp-584 和 navbar-components（logo / notification-menu / user-menu）照抄，Origin 自己那套 ui（avatar、button、dropdown-menu、input、navigation-menu、popover）复制进 ui/；
// md: 断点改成按框宽的容器查询（@3xl），顶部「桌面 / 窄屏」切换演示窄屏汉堡菜单；汉堡 popover 是 portal 出去的，去掉了它身上的 md:hidden / md:gap-2；
// 原作 ⌘K 只是提示样式，这里让焦点在 Demo 里时按 ⌘K / Ctrl+K 聚焦搜索框；下行链接点哪个高亮哪个（原作写死在 Home）；头像图片本地内联。
import { useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import Comp584 from "./comp-584";

const VARIANTS = [
  { key: "desktop", label: "桌面" },
  { key: "mobile", label: "窄屏" },
] as const;

export default function Demo() {
  const [v, setV] = useState<string>("desktop");
  const rootRef = useRef<HTMLDivElement>(null);
  const mobile = v === "mobile";

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      <div
        ref={rootRef}
        // tabIndex=-1：点框里任意处就把焦点留在框内，⌘K 才能生效
        tabIndex={-1}
        className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background outline-none"
        onKeyDown={(e) => {
          if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            rootRef.current?.querySelector<HTMLInputElement>("input[type=search]")?.focus();
          }
        }}
        // 演示里的链接都是 href="#"，拦掉跳转，免得把候选页滚回顶部
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a[href^="#"]')) e.preventDefault();
        }}
      >
        <div className={cn("@container flex h-full flex-col", mobile && "mx-auto w-[390px] border-x")}>
          <Comp584 />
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
