// 来源：https://uipolish.com/docs/diff-view （UI Polish，cortez/uipolish，MIT）
// 移植：ui/ 下照 registry 原样搬（CSS Modules：diff-view + 自写 Myers diff、icons、text；registry 里的 copy-text.ts 组件没用到，未搬），只改了：
// tokens.css 收窄到 .uipolish-diff-view（Demo 根，不挂 :root，深色跟 html.dark）；text.module.css 的 @property 变量和 keyframes 加 id 前缀。
// Demo 照原作 src/previews/diff-view.tsx 的两段（待审改动，折叠段可点开；「Write the edit again」按原作 14 字符 / 40ms 流式重放，ghost 占位），改用 VariantTabs 切换，切到「流式写入」自动播一遍；另加一段原作组件自带的「无改动」空态。
// Button 原作取自同库 button 组件，这里搬了 uipolish-code-block 同款的 button 一份进 ui/button。
import { useEffect, useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "./ui/button/button";
import { DiffView } from "./ui/diff-view/diff-view";
import styles from "./demo.module.css";
import "./tokens.css";

const BEFORE = `import { Money } from "./money";

export type Zone = "local" | "regional" | "national";

// Flat rates per zone, in cents.
const RATES: Record<Zone, number> = {
  local: 499,
  regional: 899,
  national: 1299,
};

const FREE_SHIPPING_OVER = 5000;

export function zoneFor(postalCode: string): Zone {
  if (postalCode.startsWith("97")) return "local";
  if (postalCode.startsWith("98")) return "regional";
  return "national";
}

export function isRemote(postalCode: string) {
  return postalCode.startsWith("995");
}

export function packageCount(items: number) {
  return Math.ceil(items / 6);
}

export function estimateDays(zone: Zone) {
  return zone === "local" ? 1 : zone === "regional" ? 3 : 5;
}

export function shippingFor(subtotal: number, postalCode: string): Money {
  if (subtotal > FREE_SHIPPING_OVER) return Money.zero();
  const zone = zoneFor(postalCode);
  return Money.cents(RATES[zone]);
}
`;

const AFTER = `import { Money } from "./money";

export type Zone = "local" | "regional" | "national";

// Flat rates per zone, in cents.
const RATES: Record<Zone, number> = {
  local: 499,
  regional: 999,
  national: 1499,
};

const FREE_SHIPPING_OVER = 7500;

export function zoneFor(postalCode: string): Zone {
  if (postalCode.startsWith("97")) return "local";
  if (postalCode.startsWith("98")) return "regional";
  return "national";
}

export function isRemote(postalCode: string) {
  return postalCode.startsWith("995");
}

export function packageCount(items: number) {
  return Math.ceil(items / 6);
}

export function estimateDays(zone: Zone) {
  return zone === "local" ? 1 : zone === "regional" ? 3 : 5;
}

export function shippingFor(subtotal: number, postalCode: string): Money {
  // Orders at the threshold ship free too.
  if (subtotal >= FREE_SHIPPING_OVER) return Money.zero();
  const zone = zoneFor(postalCode);
  const surcharge = isRemote(postalCode) ? 1000 : 0;
  return Money.cents(RATES[zone] + surcharge);
}
`;

/** Characters per tick and ticks per second, roughly how fast a model writes. */
const CHUNK = 14;
const TICK = 40;

const VARIANTS = [
  { key: "review", label: "待审改动" },
  { key: "stream", label: "流式写入" },
  { key: "same", label: "无改动" },
] as const;

export default function Demo() {
  const [v, setV] = useState<(typeof VARIANTS)[number]["key"]>("review");
  const [length, setLength] = useState(AFTER.length);
  const timer = useRef(0);
  const streaming = length < AFTER.length;

  useEffect(() => () => clearInterval(timer.current), []);

  function play() {
    clearInterval(timer.current);
    setLength(0);
    timer.current = window.setInterval(() => {
      setLength((n) => {
        const next = Math.min(AFTER.length, n + CHUNK);
        if (next === AFTER.length) clearInterval(timer.current);
        return next;
      });
    }, TICK);
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <VariantTabs
        items={VARIANTS}
        value={v}
        onChange={(k) => {
          setV(k);
          if (k === "stream") play();
          else {
            clearInterval(timer.current);
            setLength(AFTER.length);
          }
        }}
      />
      <div className={`uipolish-diff-view ${styles.root}`}>
        <div className={styles.stage}>
          {v === "review" && (
            <section className={styles.group}>
              <h2 className={styles.heading}>An edit to review</h2>
              <DiffView name="checkout/shipping.ts" before={BEFORE} after={AFTER} />
            </section>
          )}
          {v === "stream" && (
            <section className={styles.group}>
              <h2 className={styles.heading}>While it’s being written</h2>
              <div className={styles.row}>
                <Button variant="secondary" onClick={play} busy={streaming}>
                  Write the edit again
                </Button>
              </div>
              {/* The finished diff holds the space from the start; the live one is
                  drawn over it and never resizes the page while it streams. */}
              <div className={styles.reserve}>
                <div className={styles.ghost} aria-hidden="true" inert>
                  <DiffView name="checkout/shipping.ts" before={BEFORE} after={AFTER} />
                </div>
                <div className={styles.live} data-streaming={streaming || undefined}>
                  <DiffView name="checkout/shipping.ts" before={BEFORE} after={AFTER.slice(0, length)} streaming={streaming} />
                </div>
              </div>
            </section>
          )}
          {v === "same" && (
            <section className={styles.group}>
              <h2 className={styles.heading}>No changes</h2>
              <DiffView name="checkout/shipping.ts" before={BEFORE} after={BEFORE} />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
