// 来源：https://furin.dev/components/download-button （Furin，MTVelazquez/furin，MIT）
// 移植：DownloadButton.tsx / .css 原样搬。Demo 照原作演示页的默认参数（Download / Done、furin-kit.zip 4.2 MB、3200ms、复原 2600ms、
// #F3F4F7 / #6EE0A6、autoplay 3.5 秒，有人点过就停），配深色舞台（原作文字和进度条按深底设计），右上角 Restart 重新挂载（演示页同款）。
// 没演示 href 真下载：候选页里点了会真的下文件。下载中再点一次是取消，原作行为。
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { DownloadButton } from "./DownloadButton";

export default function Demo() {
  const [run, setRun] = useState(0);
  return (
    <div className="relative grid h-[260px] w-full place-items-center overflow-hidden rounded-xl bg-[#0b0c0f]">
      <button
        type="button"
        onClick={() => setRun((n) => n + 1)}
        className="absolute top-3 right-3 inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs text-white/60 transition-colors hover:bg-white/10 hover:text-white"
      >
        <RotateCcw className="size-3.5" aria-hidden />
        Restart
      </button>
      <DownloadButton key={run} autoplay={3.5} />
    </div>
  );
}
