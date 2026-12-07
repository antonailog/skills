// 来源: https://uipkge.dev/blocks/social-proof-video-wall | 许可证: MIT (uday-a/uipkge-registry LICENSE)
// 移植调整: 使用本地 Card 原语与工程 @/ui/badge；将原作未定义的 text-success 映射为 emerald 语义色；将视频播放弹层的 fixed inset-0 改为容器内 absolute 定位并补充播放/暂停计时进度条，使用容器查询适配候选页卡片宽度。

import { SocialProofVideoWall } from "./social-proof-video-wall";

export default function UipkgeVideoTestimonialWallDemo() {
  return <SocialProofVideoWall />;
}
