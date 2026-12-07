// 自建仿制：参考 https://www.shadcnblocks.com/block/user-profile6，不是原作代码
// 依据实拍截图与公开预览页观察自建：上方大圆头像 + 身份头（姓名、公司职位、所在地、简介、社交图标），下方 About / Experience / Projects 三分段页签切换；头像采用离线 SVG 肖像以兼容单文件离线构建。
import { UserProfile } from "./user-profile";

export default function ShadcnblocksUserProfileDemo() {
  return (
    <div className="flex w-full justify-center">
      <UserProfile />
    </div>
  );
}
