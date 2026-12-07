// 来源: https://uipkge.dev/blocks/customer-reviews | 许可证: MIT (uday-a/uipkge-registry LICENSE)
// 移植调整: 使用工程 @/ui/{avatar,badge,button,select} 与本地补全的 Card/Progress/Rating 原语（支持半星只读与悬停打分）；将原作未定义的 success/warning 语义色映射为 emerald/amber，将买家晒图灯箱的 fixed inset-0 改为容器内 absolute+sticky 定位，并用容器查询适配候选页卡片宽度。

import { CustomerReviews } from "./customer-reviews";

export default function UipkgeCustomerReviewsDemo() {
  return <CustomerReviews />;
}
