// 来源：https://ui.watermelon.sh/animated-components/voice-chat-disclosure （WatermelonCorp/watermelon-platform） · 许可证：MIT（WatermelonCorp/watermelon-platform LICENSE）
// 移植：完整保留原作 200 行胶囊展开共享动画（LayoutGroup + layoutId）、跃动音频波纹、@hugeicons 与 react-icons 图标；将展开态 100vw 改为卡片内 100%、外部 pravatar 改为内置离线 SVG 肖像，并接通 Join Now 与点击头像切换说话态交互。
import { useState } from "react";
import {
  DEFAULT_VOICE_USERS,
  VoiceChatDisclosure,
  type User,
} from "./voice-chat-disclosure";

export default function Demo() {
  const [users, setUsers] = useState<User[]>(DEFAULT_VOICE_USERS);
  const [joined, setJoined] = useState(false);

  const toggleSpeaker = (id: number) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, active: !u.active } : u)),
    );
  };

  const speakingNames = users
    .filter((u) => u.active)
    .map((u) => u.name)
    .join("、");

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4 py-4">
      <div className="flex min-h-[160px] w-full items-center justify-center pt-5 pb-2">
        <VoiceChatDisclosure
          users={users}
          title={joined ? "Voice Chat · Live" : "Voice Chat"}
          ctaText={joined ? "Leave Room" : "Join Now"}
          helperText={
            joined
              ? "Connected · Mic is muted. Tap any avatar to toggle speaking."
              : "Mic will be muted initially."
          }
          onJoinClick={() => setJoined((v) => !v)}
          onUserClick={toggleSpeaker}
        />
      </div>
      <p className="text-center text-xs text-muted-foreground">
        点击胶囊展开成员宫格 · 展开后点头像可切换发言波纹（当前发言：{speakingNames || "无"}）
      </p>
    </div>
  );
}
