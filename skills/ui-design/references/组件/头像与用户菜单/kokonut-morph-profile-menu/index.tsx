// 来源：https://kokonutui.com/docs/navigation/profile-dropdown | 许可证：MIT（kokonut-labs/kokonutui）
// 移植说明：完整保留原作卡片原地变形展开、共享 layoutId 过渡、在线状态/明暗主题/多账号子页切换及长按进度条防误触登出；为展开面板预留纵向空间并在容器内本地响应暗色切换，不改全局主题。

import { useState } from "react";
import { CreditCard, Settings, User } from "lucide-react";
import { cn } from "@/lib/utils";
import ProfileDropdown, {
  SAMPLE_ACCOUNTS,
  type Account,
  type AccountStatus,
  type AccountTheme,
  type ProfileMenuItem,
} from "./profile-dropdown";

const EXTRA_ACCOUNTS: Account[] = [
  { id: "lab", name: "Kokonut Lab", email: "ops@kokonut.lab", plan: "Scale" },
  { id: "dev", name: "Sandbox Dev", email: "dev@sandbox.io", plan: "Free" },
];

export default function KokonutMorphProfileMenuDemo() {
  const [accounts, setAccounts] = useState<Account[]>(SAMPLE_ACCOUNTS);
  const [theme, setTheme] = useState<AccountTheme>("system");
  const [status, setStatus] = useState<AccountStatus>("online");
  const [feedback, setFeedback] = useState<string>(
    "点击头像卡展开菜单；可切状态 / 主题 / 多账号，长按 Sign out 确认退出"
  );

  const items: ProfileMenuItem[] = [
    {
      label: "Profile",
      icon: <User className="size-4" />,
      onSelect: () => setFeedback("打开了 Profile 页面"),
    },
    {
      label: "Settings",
      icon: <Settings className="size-4" />,
      value: "⌘,",
      onSelect: () => setFeedback("打开了 Settings（⌘,）"),
    },
    {
      label: "Billing",
      icon: <CreditCard className="size-4" />,
      onSelect: () => setFeedback("打开了 Billing 账单"),
    },
  ];

  const handleAddAccount = () => {
    const next = EXTRA_ACCOUNTS.find(
      (candidate) => !accounts.some((acc) => acc.id === candidate.id)
    );
    if (next) {
      setAccounts((prev) => [...prev, next]);
      setFeedback(`已添加账号：${next.name}（再次展开 Switch account 可见）`);
    } else {
      setFeedback("示例账号已全部添加");
    }
  };

  return (
    <div
      className={cn(
        "flex min-h-[450px] w-full flex-col items-center justify-between rounded-xl border border-transparent p-4 transition-colors",
        theme === "dark" && "dark border-zinc-800 bg-zinc-950"
      )}
    >
      <div className="flex w-full justify-center pt-2 pl-12">
        <ProfileDropdown
          accounts={accounts}
          items={items}
          theme={theme}
          onThemeChange={(next) => {
            setTheme(next);
            setFeedback(`主题已切换为：${next}`);
          }}
          status={status}
          onStatusChange={(next) => {
            setStatus(next);
            setFeedback(`在线状态已切换为：${next}`);
          }}
          onAccountChange={(acc) =>
            setFeedback(`已切换账号：${acc.name} (${acc.email})`)
          }
          onAddAccount={handleAddAccount}
          onSignOut={() => setFeedback("已完成长按确认：Sign out")}
        />
      </div>

      <p className="mt-4 text-center text-xs text-zinc-500 dark:text-zinc-400">
        {feedback}
      </p>
    </div>
  );
}
