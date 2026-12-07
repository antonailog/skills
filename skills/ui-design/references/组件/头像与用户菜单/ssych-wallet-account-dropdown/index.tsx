// 来源：https://ssych.com/library/account-dropdown （savvasicevs/ssych-ui） · 许可证：MIT（savvasicevs/ssych-ui LICENSE）
// 移植：完整保留原作 256 行 AccountDropdown 与 58 行 control-classes 材质令牌（5×5 镜像墨水点阵 Identicon、48px 触发胶囊、下拉展开动效、悬停单行时其余行 45% 退隐并在余额下方浮现资产占比百分比、当前选中项描边打勾动画、外部点击与 Esc 收起）；触发器伪元素悬停圆角由 rounded-full 修正为与按钮一致的 rounded-[14px]，并提供默认地址点阵与自定义钱包图标（renderIcon）两个变体演示。
import { useState, type ReactNode } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { AccountDropdown, DEFAULT_ACCOUNTS, type Account } from "./account-dropdown";

const VARIANTS = [
  { key: "identicon", label: "地址点阵（默认）" },
  { key: "wallets", label: "自定义钱包图标" },
] as const;

type Mode = (typeof VARIANTS)[number]["key"];

const WALLET_ACCOUNTS: Account[] = [
  { label: "Treasury · ETH", address: "0x8f3C…9aD1", balance: 41205.12, wallet: "MetaMask" },
  { label: "Vault · Cold", address: "bc1qxy…0wlh", balance: 18450.0, wallet: "Ledger" },
  { label: "Ops · SOL", address: "7xKX…9pQm", balance: 6918.45, wallet: "Phantom" },
  { label: "Multisig · Safe", address: "0x44Ba…E77f", balance: 2490.8, wallet: "Safe" },
];

function renderWalletIcon(symbol: string, size: number): ReactNode {
  const s = Math.round(size * 0.56);
  const glyph = (() => {
    switch (symbol) {
      case "MetaMask":
        return (
          <svg width={s} height={s} viewBox="0 0 16 16" fill="none">
            <path
              d="M3 3.2 7.2 6.3 6.3 9.7 3.8 11.4 3 3.2ZM13 3.2 8.8 6.3 9.7 9.7 12.2 11.4 13 3.2ZM6.3 9.7h3.4L8 12.8 6.3 9.7Z"
              fill="currentColor"
              fillOpacity={0.82}
            />
          </svg>
        );
      case "Ledger":
        return (
          <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6}>
            <path d="M3 6V3.5h2.5M10.5 3.5H13V6M13 10v2.5h-2.5M5.5 12.5H3V10" strokeLinecap="square" />
            <path d="M6.5 6v4h3.5" strokeLinecap="square" />
          </svg>
        );
      case "Phantom":
        return (
          <svg width={s} height={s} viewBox="0 0 16 16" fill="none">
            <path
              d="M8 2.6c-3 0-5.2 2.4-5.2 5.4 0 2.5 1.4 4.4 3.5 4.4 1.1 0 1.7-.7 2.2-.7.5 0 1 .7 1.9.7 1.7 0 2.8-1.8 2.8-4.4 0-3-2.2-5.4-5.2-5.4Z"
              fill="currentColor"
              fillOpacity={0.82}
            />
            <circle cx="6.7" cy="7.5" r="0.95" fill="var(--background)" />
            <circle cx="9.6" cy="7.5" r="0.95" fill="var(--background)" />
          </svg>
        );
      case "Safe":
        return (
          <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5}>
            <rect x="3" y="3" width="10" height="10" rx="2.5" />
            <circle cx="8" cy="8" r="2" />
          </svg>
        );
      default:
        return null;
    }
  })();

  if (!glyph) return null;

  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full bg-foreground/[0.09] text-foreground/85"
      style={{ width: size, height: size }}
    >
      {glyph}
    </span>
  );
}

export default function Demo() {
  const [mode, setMode] = useState<Mode>("identicon");
  const [selected, setSelected] = useState<Account>(DEFAULT_ACCOUNTS[0]);

  const accounts = mode === "identicon" ? DEFAULT_ACCOUNTS : WALLET_ACCOUNTS;

  const handleModeChange = (next: Mode) => {
    setMode(next);
    setSelected(next === "identicon" ? DEFAULT_ACCOUNTS[0] : WALLET_ACCOUNTS[0]);
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={mode} onChange={handleModeChange} />

      <div className="flex min-h-[304px] w-full flex-col items-center justify-start rounded-2xl border border-border bg-card px-6 pt-6 pb-8 shadow-xs">
        <AccountDropdown
          key={mode}
          accounts={accounts}
          renderIcon={mode === "wallets" ? renderWalletIcon : undefined}
          onSelect={setSelected}
        />
      </div>

      <p className="text-center text-xs text-muted-foreground">
        点击胶囊展开列表 · 悬停账号查看总资产占比 · 当前：{selected.label}（{selected.address}）
      </p>
    </div>
  );
}
