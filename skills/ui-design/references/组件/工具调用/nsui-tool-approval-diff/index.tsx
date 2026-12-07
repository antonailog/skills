// 来源：https://design.helpmarq.com/components/approval-inline-diff （ns-ui，nikolas-sapa/ns-ui，MIT）
// 移植：组件内联 <style> 和 registry cssVars 挪进 nsui-tad.css 并加 id 前缀；Demo 照原作 demo.tsx，去掉 min-h-screen 外壳

import { useState } from "react";
import { AssayGate } from "./component";
import "./nsui-tad.css";

// 原作用固定时间戳，避免 SSR 水合不一致
const DENIED_AT = Date.UTC(2026, 6, 21, 14, 9, 27);
const APPROVED_AT = Date.UTC(2026, 6, 21, 13, 33, 4);

export default function AssayGateDemo() {
  // 决定之后 2.6 秒换一条新的待批调用，同一个 Demo 可以反复玩
  const [resetKey, setResetKey] = useState(0);

  return (
    <div className="nsui-tad-demo flex justify-center bg-background px-6 py-10">
      <div className="w-full max-w-lg">
        <p className="mb-8 font-mono text-xs uppercase tracking-[0.2em] text-(--nsui-tad-muted)">
          ns-ui / approval-inline-diff — tool-call approval
        </p>

        <section className="rounded-md border border-border bg-(--nsui-tad-surface)/40 p-5">
          <h2 className="text-sm font-medium text-foreground">Awaiting your review</h2>
          <p className="mt-1 text-sm leading-relaxed text-(--nsui-tad-muted)">
            deploy-agent wants to run a shell command — someone already caught the target and
            walked it back to staging. Edit any argument before you decide; the change is
            recorded, not silently applied.
          </p>
          <div className="mt-4">
            <AssayGate
              key={resetKey}
              toolName="execute_shell"
              requestedBy="deploy-agent"
              fields={[
                { key: "command", label: "command", value: "npm run deploy --env=prod" },
                { key: "cwd", label: "working directory", value: "/srv/app" },
                { key: "timeout_s", label: "timeout (s)", value: "30" },
              ]}
              initialValues={{ command: "npm run deploy --env=staging" }}
              onDecision={() => {
                setTimeout(() => setResetKey((k) => k + 1), 2600);
              }}
            />
          </div>
        </section>

        <section className="mt-6 rounded-md border border-border bg-(--nsui-tad-surface)/40 p-5">
          <h2 className="text-sm font-medium text-foreground">Recent decisions</h2>
          <div className="mt-4 space-y-3">
            <AssayGate
              toolName="send_email"
              requestedBy="outreach-agent"
              fields={[
                { key: "to", label: "to", value: "finance@acme.co" },
                { key: "subject", label: "subject", value: "Q3 invoice — final notice" },
              ]}
              initialDecision={{ outcome: "denied", actor: "you", timestamp: DENIED_AT }}
            />
            <AssayGate
              toolName="update_dns_record"
              requestedBy="infra-agent"
              fields={[
                { key: "zone", label: "zone", value: "acme.co" },
                { key: "record", label: "record", value: "A  status.acme.co" },
                { key: "value", label: "new value", value: "203.0.113.42" },
              ]}
              initialDecision={{ outcome: "approved", actor: "you", timestamp: APPROVED_AT }}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
