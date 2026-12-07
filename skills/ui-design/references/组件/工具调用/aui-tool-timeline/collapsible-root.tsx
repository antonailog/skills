// 来源：assistant-ui packages/ui/src/components/react/assistant-ui/elements/collapsible-root.tsx（MIT）。
// 调研时抓到的 registry 版是 radix 实现，但 tool-timeline 的样式（--collapsible-panel-height、data-starting-style、data-panel-open）
// 是按 Base UI 写的；仓库 main 已换成 Base UI，这里跟 main。
import { Collapsible } from "@base-ui/react/collapsible";
import { forwardRef } from "react";

export const CollapsibleRoot = forwardRef<
  React.ComponentRef<typeof Collapsible.Root>,
  React.ComponentPropsWithoutRef<typeof Collapsible.Root>
>(function CollapsibleRoot(props, ref) {
  return <Collapsible.Root ref={ref} data-slot="collapsible" {...props} />;
});

export function CollapsibleTrigger({ ...props }: Collapsible.Trigger.Props) {
  return <Collapsible.Trigger data-slot="collapsible-trigger" {...props} />;
}

export function CollapsibleContent({ ...props }: Collapsible.Panel.Props) {
  return <Collapsible.Panel data-slot="collapsible-content" {...props} />;
}
