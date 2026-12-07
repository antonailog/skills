// 来源：https://raw.githubusercontent.com/amankaushik481/minidev-ui/main/src/registry/ui/audio-recorder.tsx（amankaushik481/minidev-ui，MIT）
// 移植说明：通过带 minidev-ar 前缀的语义 CSS 变量完整还原 MiniDev 亮/暗配色与立体阴影；新增「模拟麦克风」模式以便无麦环境走通录制、暂停、继续、波形拖拽/键盘试听、重录与 WAV 下载，同时保留原生 MediaRecorder 真实麦克风模式。
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { AudioRecorder } from "./audio-recorder";

const CAPTURE_MODES = [
  { key: "simulated", label: "模拟麦克风（免授权体验）" },
  { key: "microphone", label: "真实麦克风（MediaRecorder）" },
] as const;

type CaptureMode = (typeof CAPTURE_MODES)[number]["key"];

export default function MiniDevAudioRecorderDemo() {
  const [captureMode, setCaptureMode] = useState<CaptureMode>("simulated");

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4">
      <VariantTabs
        items={CAPTURE_MODES}
        value={captureMode}
        onChange={setCaptureMode}
        ariaLabel="采集方式"
      />

      <AudioRecorder
        key={captureMode}
        captureMode={captureMode}
        maxDuration={60}
        title="Voice note"
        description="Attach to invoice INV-2041 for Northwind"
        fileName="voice-note"
      />
    </div>
  );
}
