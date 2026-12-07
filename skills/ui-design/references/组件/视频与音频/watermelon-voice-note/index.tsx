// 来源：https://ui.watermelon.sh/r/voice-note.json（WatermelonCorp/watermelon-platform，MIT）
// 移植说明：完整保留胶囊弹簧形变、红色环形计时描边、动态声波条、倒计时试听与滚动数字动效，补充按钮无障碍标签与发送/取消反馈条。
import { useState } from "react";
import { VoiceNote } from "./voice-note";

export default function WatermelonVoiceNoteDemo() {
  const [lastEvent, setLastEvent] = useState<string>(
    "点击麦克风开始录制（最长 4 秒），录制完成后可试听、取消或一键发送",
  );

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-2">
      <VoiceNote
        maxDuration={4}
        onSend={({ duration }) => {
          setLastEvent(`已发送语音备忘录（时长 ${duration}s）`);
        }}
        onCancel={() => {
          setLastEvent("已取消当前语音录制");
        }}
      />
      <p className="text-center text-xs text-muted-foreground">{lastEvent}</p>
    </div>
  );
}
