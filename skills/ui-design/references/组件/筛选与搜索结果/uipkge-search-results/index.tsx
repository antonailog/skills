// 来源: https://uipkge.dev/blocks/search-results-page | 许可证: MIT (uday-a/uipkge-registry)
// 移植说明: 同目录补齐原生 Chip 与 Highlight 原语，将搜索词高亮接入结果标题/摘要，同步芯片与左侧分面复选框，并实现真实过滤、分页与无结果兜底态。

import { SearchResultsPage } from "./SearchResultsPage"

export default function UipkgeSearchResultsDemo() {
  return (
    <div className="w-full">
      <SearchResultsPage />
    </div>
  )
}
