// 来源：https://kokonutui.com/r/synced-transcript.json（kokonut-labs/kokonutui，MIT）
// 移植说明：完整保留原作逐词滑动高亮、自动滚动居中、手动滚离浮现 Back to now、点击任意词跳转与倍速切换。
import SyncedTranscript from "./synced-transcript";

export default function KokonutSyncedTranscriptDemo() {
  return (
    <div className="mx-auto flex w-full flex-col items-center gap-3">
      <SyncedTranscript />
      <p className="text-center text-xs text-muted-foreground">
        点击播放逐词高亮 · 点击文稿中任意单词或时间戳立即跳转 · 滚轮滚离当前句自动浮现「Back to now」
      </p>
    </div>
  );
}
