// 来源：https://uipolish.com/components/button （UI Polish，cortez/uipolish，MIT）
// 移植：ui/ 下照 registry 原样搬（button、use-delayed-busy、text-morph、copy-text），只改了：tokens.css 收窄到 .uipolish-button-press（Demo 根，深色跟 html.dark）；
// @property 变量和 keyframes 加 id 前缀；text-morph 的 composes srOnly 直接写进 .label，findLastIndex 改成倒序循环（工程 lib 是 ES2022）。
// Demo 用原作文档里的几段用法（Save changes / Saving…、Copy → Copied、block），再把四种变体、三种尺寸、图标按钮、禁用摆出来；
// 忙碌用本地计时器模拟 1.6 秒的保存，另放一个 150ms 的快速保存演示「快的不闪忙碌态」；Copied 2 秒后复原是 Demo 自己加的（原作由调用方决定）。图标用 lucide。
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { Button } from "./ui/button/button";
import { copyText } from "./ui/text/copy-text";
import styles from "./demo.module.css";
import "./tokens.css";

function useTimedBusy(ms: number) {
  const [busy, setBusy] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const run = () => {
    setBusy(true);
    timer.current = window.setTimeout(() => setBusy(false), ms);
  };
  return [busy, run] as const;
}

export default function Demo() {
  const [saving, save] = useTimedBusy(1600);
  const [quick, quickSave] = useTimedBusy(150);
  const [deleting, del] = useTimedBusy(1600);
  const [signingIn, signIn] = useTimedBusy(1600);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  async function copy() {
    await copyText("npx shadcn@latest add https://uipolish.com/r/button.json");
    setCopied(true);
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className={`uipolish-button-press ${styles.root} w-full`}>
      <div className={styles.stage}>
        <div className={styles.group}>
          <span className={styles.label}>Variants</span>
          <div className={styles.row}>
            <Button>Save changes</Button>
            <Button variant="secondary">Cancel</Button>
            <Button variant="ghost">Skip</Button>
            <Button variant="danger">Delete</Button>
          </div>
        </div>

        <div className={styles.group}>
          <span className={styles.label}>Sizes</span>
          <div className={styles.row}>
            <Button size="sm">Small</Button>
            <Button>Medium</Button>
            <Button size="lg">Large</Button>
            <Button size="sm" variant="secondary" aria-label="Add">
              <Plus strokeWidth={1.5} />
            </Button>
            <Button variant="secondary" aria-label="Add">
              <Plus strokeWidth={1.5} />
            </Button>
            <Button size="lg" variant="secondary" aria-label="Add">
              <Plus strokeWidth={1.5} />
            </Button>
          </div>
        </div>

        <div className={styles.group}>
          <span className={styles.label}>Busy</span>
          <div className={styles.row}>
            <Button busy={saving} busyLabel="Saving…" onClick={save}>
              Save changes
            </Button>
            <Button variant="secondary" busy={quick} busyLabel="Saving…" onClick={quickSave}>
              Quick save
            </Button>
            <Button variant="danger" busy={deleting} busyLabel="Deleting…" onClick={del}>
              <Trash2 strokeWidth={1.5} />
              Delete
            </Button>
          </div>
        </div>

        <div className={styles.group}>
          <span className={styles.label}>Label change</span>
          <div className={styles.row}>
            <Button variant="secondary" onClick={copy}>
              {copied ? "Copied" : "Copy"}
            </Button>
            <span role="status" className={styles.srOnly}>
              {copied ? "Copied" : ""}
            </span>
          </div>
        </div>

        <div className={styles.group}>
          <span className={styles.label}>Disabled</span>
          <div className={styles.row}>
            <Button disabled>Save changes</Button>
            <Button variant="secondary" disabled>
              Cancel
            </Button>
          </div>
        </div>

        <div className={styles.group}>
          <span className={styles.label}>Block</span>
          <div className={styles.narrow}>
            <Button block busy={signingIn} onClick={signIn}>
              Continue with email
              <ArrowRight strokeWidth={1.5} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
