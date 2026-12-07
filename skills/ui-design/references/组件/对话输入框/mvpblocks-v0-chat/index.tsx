// 来源：https://github.com/subhadeeproy3902/mvpblocks/blob/main/components/mvpblocks/chatbot-ui/v0-chat.tsx 与 bolt.tsx（https://blocks.mvp-subha.me/r/v0-chat.json、bolt.json）· 许可证：BSD-3-Clause
import { VariantTabs } from "@/lib/variant-tabs";
import { useState } from "react";
import { cn } from "@/lib/utils";
import VercelV0Chat from "./v0-chat";
import BoltChat from "./bolt";

const VARIANTS = [
  { key: "v0", label: "v0", Comp: VercelV0Chat },
  { key: "bolt", label: "bolt.new", Comp: BoltChat },
] as const;

export default function Demo() {
  const [variant, setVariant] = useState<(typeof VARIANTS)[number]["key"]>("v0");
  const Comp = VARIANTS.find((v) => v.key === variant)!.Comp;
  return (
    <div className="w-full">
      <div className="flex justify-center">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      </div>
      <Comp />
    </div>
  );
}
