// 来源：https://kokonutui.com/docs/components/particle-button （KokonutUI，kokonut-labs/kokonutui，MIT）
// 移植：particle-button.tsx 照原作，只改了 buttonVariants 的导入路径（工程的 shadcn button）。
// Demo：原作文档没有预览示例，这里用本地计时器模拟接口（onClick 返回 1.5 秒后 resolve / reject 的 Promise），
// 顶部切换下一次点击的结果：成功（对勾 + 粒子）/ 失败（抖动 + Try again）/ 不返回 Promise（直接成功）；按钮摆出 shadcn 的几种变体和尺寸。
import { useState } from "react";
import { Send } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import ParticleButton from "./particle-button";

type Outcome = "resolve" | "reject" | "plain";
const OUTCOMES = [
  { key: "resolve", label: "成功" },
  { key: "reject", label: "失败" },
  { key: "plain", label: "不返回 Promise" },
] as const;

const PENDING_MS = 1500;

export default function Demo() {
  const [outcome, setOutcome] = useState<Outcome>("resolve");

  const act = () => {
    if (outcome === "plain") return undefined;
    return new Promise<void>((resolve, reject) =>
      setTimeout(() => (outcome === "resolve" ? resolve() : reject(new Error("Network error"))), PENDING_MS),
    );
  };

  return (
    <div className="grid w-full gap-8">
      <VariantTabs items={OUTCOMES} value={outcome} onChange={setOutcome} />
      <div className="grid justify-items-center gap-8 py-6">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <ParticleButton onClick={act} />
          <ParticleButton variant="outline" onClick={act} pendingLabel="Publishing" successLabel="Published" icon={<Send aria-hidden />}>
            Publish
          </ParticleButton>
          <ParticleButton variant="secondary" onClick={act} pendingLabel="Sending" successLabel="Sent">
            Send invite
          </ParticleButton>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <ParticleButton size="sm" onClick={act} />
          <ParticleButton size="lg" onClick={act} />
          <ParticleButton particles={false} onClick={act}>
            No particles
          </ParticleButton>
        </div>
      </div>
    </div>
  );
}
