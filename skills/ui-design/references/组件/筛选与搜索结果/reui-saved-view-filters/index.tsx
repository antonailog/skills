// 来源: https://reui.io/components/filters | 许可证: MIT (keenthemes/reui)
// 移植说明: 完整保留 ReUI filters 引擎（14 文件）与 c-filters-4 保存视图 + 异步分页目录示例；同目录补齐内联 Cascader、IconPlaceholder、ButtonGroup 及非模态且 portal 至 Demo 容器内的 @base-ui/react 弹层封装。

import * as React from "react"
import { PortalContainerProvider } from "./base-primitives"
import { Pattern } from "./c-filters-4"

export default function ReuiSavedViewFiltersDemo() {
  const [portalContainer, setPortalContainer] =
    React.useState<HTMLDivElement | null>(null)

  return (
    <div ref={setPortalContainer} className="relative w-full">
      <PortalContainerProvider container={portalContainer}>
        <Pattern />
      </PortalContainerProvider>
    </div>
  )
}
