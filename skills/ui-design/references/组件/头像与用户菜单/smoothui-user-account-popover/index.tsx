// 来源：https://smoothui.dev/docs/components/user-account-avatar | 许可证：MIT（educlopez/smoothui）
// 移植说明：合并配套 SmoothButton，将 @radix-ui/react-popover 改用统一 radix-ui 包并设 modal={false}，将 SmoothUI 品牌色变量作用域化为 --smoothui-uap-*，头像采用内联 SVG 避免离线裂图。

import { useState } from "react";
import UserAccountAvatar, { type UserData } from "./user-account-avatar";
import "./smoothui-user-account-popover.css";

const DEMO_AVATAR_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f472b6"/>
        <stop offset="100%" stop-color="#fb7185"/>
      </linearGradient>
    </defs>
    <rect width="96" height="96" rx="48" fill="url(#g)"/>
    <circle cx="48" cy="36" r="16" fill="#fff" fill-opacity="0.92"/>
    <path d="M20 84c4-18 16-26 28-26s24 8 28 26" fill="#fff" fill-opacity="0.92"/>
  </svg>`
)}`;

const INITIAL_USER: UserData = {
  name: "Eduardo Calvo",
  email: "edu@smoothui.dev",
  avatar: DEMO_AVATAR_SVG,
};

export default function SmoothuiUserAccountPopoverDemo() {
  const [user, setUser] = useState<UserData>(INITIAL_USER);
  const [statusMsg, setStatusMsg] = useState<string>(
    "点击头像展开浮层，体验就地编辑资料与订单履约进度条"
  );

  return (
    <div className="smoothui-uap-scope flex w-full flex-col items-center gap-4">
      <div className="flex w-full max-w-[400px] items-center justify-between rounded-xl border border-border bg-card px-4 py-3 shadow-xs">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-foreground">
            {user.name}
          </div>
          <div className="truncate text-xs text-muted-foreground">
            {user.email}
          </div>
        </div>

        <UserAccountAvatar
          user={user}
          onProfileSave={(updated) => {
            setUser(updated);
            setStatusMsg(`已保存资料：${updated.name}（${updated.email}）`);
          }}
          onOrderView={(orderId) => {
            setStatusMsg(`正在查看订单详情：${orderId}`);
          }}
        />
      </div>

      <p className="text-center text-xs text-muted-foreground">{statusMsg}</p>
    </div>
  );
}
