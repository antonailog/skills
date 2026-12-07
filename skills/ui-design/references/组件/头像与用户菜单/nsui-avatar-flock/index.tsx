// 来源：https://design.helpmarq.com/components/avatar-stack-flock | 许可证：MIT（nikolas-sapa/ns-ui）
// 移植说明：完整保留零依赖 Boids 群集粒子物理模拟；将原作注册表 CSS 变量（--surface / --ns-muted / --ns-accent）作用域化为 --nsui-avatar-flock-* 以兼容宿主 Tailwind v4 主题。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  DEFAULT_FLOCK_MEMBERS,
  FlockStack,
  type FlockMember,
} from "./avatar-stack-flock";
import "./nsui-avatar-flock.css";

function makeAvatarSvg(bg: string, fg: string, initials: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="${bg}"/><circle cx="32" cy="24" r="11" fill="${fg}" fill-opacity="0.24"/><path d="M14 54c3-11 11-16 18-16s15 5 18 16" fill="${fg}" fill-opacity="0.24"/><text x="32" y="37" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="18" font-weight="600" fill="${fg}">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const COLORED_MEMBERS: FlockMember[] = [
  { name: "Mara Chen", src: makeAvatarSvg("#dbeafe", "#1d4ed8", "MC") },
  { name: "Jonas Weber", src: makeAvatarSvg("#fce7f3", "#be185d", "JW") },
  { name: "Aiko Tanaka", src: makeAvatarSvg("#dcfce7", "#15803d", "AT") },
  { name: "Sam Okafor", src: makeAvatarSvg("#fef3c7", "#b45309", "SO") },
  { name: "Lena Fischer", src: makeAvatarSvg("#ede9fe", "#6d28d9", "LF") },
  { name: "Ravi Patel", src: makeAvatarSvg("#ffedd5", "#c2410c", "RP") },
  { name: "Nora Lindqvist", src: makeAvatarSvg("#cffafe", "#0e7490", "NL") },
];

const VARIANTS = [
  { key: "initials", label: "默认首字母" },
  { key: "photos", label: "彩色头像" },
  { key: "large", label: "大尺寸队列" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

export default function NsuiAvatarFlockDemo() {
  const [variant, setVariant] = useState<VariantKey>("initials");

  return (
    <div className="nsui-avatar-flock-scope flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="w-full max-w-[460px] space-y-2">
        {variant === "initials" && (
          <FlockStack
            key="initials"
            members={DEFAULT_FLOCK_MEMBERS}
            overflow={3}
            avatarSize={28}
            className="h-[132px]"
          />
        )}
        {variant === "photos" && (
          <FlockStack
            key="photos"
            members={COLORED_MEMBERS}
            overflow={4}
            avatarSize={32}
            className="h-[132px]"
          />
        )}
        {variant === "large" && (
          <FlockStack
            key="large"
            members={DEFAULT_FLOCK_MEMBERS.slice(0, 5)}
            overflow={8}
            avatarSize={38}
            className="h-[144px]"
          />
        )}

        <p className="text-center text-xs text-muted-foreground">
          悬停或 Tab 聚焦卡片框收束整队并显现 +N 徽章，整队后悬停单个头像查看姓名
        </p>
      </div>
    </div>
  );
}
