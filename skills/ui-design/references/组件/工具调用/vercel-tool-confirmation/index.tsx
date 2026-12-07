// 来源：https://elements.ai-sdk.dev/components/confirmation （vercel/ai-elements packages/elements/src/confirmation.tsx + examples/confirmation*.tsx） · 许可证：Apache-2.0
// 移植：ai 包的 ToolUIPart 类型改成本地声明；shadcn alert 复制进本目录；Demo 用本地 state 驱动 approval，点 Approve / Reject 真的切到已批准 / 已拒绝
import { useState } from "react";
import { CheckIcon, RotateCcwIcon, XIcon } from "lucide-react";
import { nanoid } from "nanoid";
import { VariantTabs } from "@/lib/variant-tabs";
import type { ToolUIPart } from "./ai-types";
import {
  Confirmation,
  ConfirmationAccepted,
  ConfirmationAction,
  ConfirmationActions,
  ConfirmationRejected,
  ConfirmationRequest,
  ConfirmationTitle,
} from "./confirmation";

const VARIANTS = [
  { key: "file", label: "请求 · 删除文件" },
  { key: "sql", label: "请求 · 数据库查询" },
  { key: "accepted", label: "已批准" },
  { key: "rejected", label: "已拒绝" },
] as const;
type V = (typeof VARIANTS)[number]["key"];

type Approval = { id: string; approved?: boolean };
type State = ToolUIPart["state"];

function initial(v: V): { approval: Approval; state: State } {
  if (v === "accepted") return { approval: { id: nanoid(), approved: true }, state: "approval-responded" };
  if (v === "rejected") return { approval: { id: nanoid(), approved: false }, state: "output-denied" };
  return { approval: { id: nanoid() }, state: "approval-requested" };
}

export default function Demo() {
  const [v, setV] = useState<V>("file");
  const [s, setS] = useState(() => initial("file"));

  const pick = (k: V) => {
    setV(k);
    setS(initial(k));
  };
  const respond = (approved: boolean) =>
    setS((p) => ({ approval: { id: p.approval.id, approved }, state: approved ? "approval-responded" : "output-denied" }));

  const approval = s.approval as Parameters<typeof Confirmation>[0]["approval"];

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={v} onChange={pick} />
        <button
          type="button"
          onClick={() => setS(initial(v))}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <RotateCcwIcon className="size-3.5" />
          重放
        </button>
      </div>
      <div className="w-full max-w-2xl">
        <Confirmation approval={approval} state={s.state}>
          <ConfirmationTitle>
            <ConfirmationRequest>
              {v === "sql" ? (
                <>
                  This tool wants to execute a query on the production database:
                  <code className="mt-2 block rounded bg-muted p-2 text-sm">
                    SELECT * FROM users WHERE role = &apos;admin&apos;
                  </code>
                </>
              ) : (
                <>
                  This tool wants to delete the file{" "}
                  <code className="inline rounded bg-muted px-1.5 py-0.5 text-sm">/tmp/example.txt</code>. Do you
                  approve this action?
                </>
              )}
            </ConfirmationRequest>
            <ConfirmationAccepted>
              <CheckIcon className="size-4 text-green-600 dark:text-green-400" />
              <span>You approved this tool execution</span>
            </ConfirmationAccepted>
            <ConfirmationRejected>
              <XIcon className="size-4 text-destructive" />
              <span>You rejected this tool execution</span>
            </ConfirmationRejected>
          </ConfirmationTitle>
          <ConfirmationActions>
            <ConfirmationAction onClick={() => respond(false)} variant="outline">
              Reject
            </ConfirmationAction>
            <ConfirmationAction onClick={() => respond(true)} variant="default">
              Approve
            </ConfirmationAction>
          </ConfirmationActions>
        </Confirmation>
      </div>
    </div>
  );
}
