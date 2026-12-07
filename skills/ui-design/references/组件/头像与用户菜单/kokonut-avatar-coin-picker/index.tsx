// 来源：https://kokonutui.com/docs/inputs/avatar-picker （kokonut-labs/kokonutui） · 许可证：MIT（kokonut-labs/kokonutui LICENSE）
// 移植：完整原样移入 1,194 行 avatar-picker.tsx（保留确定性哈希人脸生成、连续弹簧形变、眼球追踪与眨眼、3D 厚度硬币轻弹/点击翻转、刻度表圈同步旋转、5 槽位 layoutId 飞换及洗牌按钮）；外层承接 onComplete 展示已确认 seed 反馈。
import { useState } from "react";
import { Check } from "lucide-react";
import AvatarPicker, { createFace } from "./avatar-picker";

export default function Demo() {
  const [confirmed, setConfirmed] = useState<{
    displayName: string;
    variant: number;
    seed: string;
    description: string;
  } | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-[380px] flex-col items-center gap-3">
      <AvatarPicker
        onComplete={(val) => {
          const face = createFace(val.seed);
          setConfirmed({
            ...val,
            description: face.description,
          });
        }}
      />
      {confirmed && (
        <div
          role="status"
          className="flex w-full max-w-[360px] items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-xs"
        >
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <Check className="size-3.5" />
          </span>
          <span className="min-w-0 flex-1 truncate">
            已确认 <strong className="font-medium text-foreground">{confirmed.displayName}</strong> ·{" "}
            <span className="font-mono">{confirmed.seed}</span>
          </span>
        </div>
      )}
    </div>
  );
}
