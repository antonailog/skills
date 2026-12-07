// 来源: https://magicui.design/docs/components/magic-card | 许可证: MIT（https://github.com/magicuidesign/magicui/blob/main/LICENSE.md）
// 移植说明: 原样保留 MagicCard 的 gradient 与 orb 两种模式；去掉 next-themes，改用 MutationObserver 监听 html.dark 自动切换浅/深色聚光色，复刻官方 Login 卡片 Demo。

import { useEffect, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { MagicCard } from "./magic-card";

const VARIANTS = [
  { key: "gradient", label: "Gradient 聚光边框" },
  { key: "orb", label: "Orb 弹簧光球" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

function useHtmlDark() {
  const [isDark, setIsDark] = useState(
    () => typeof document !== "undefined" && document.documentElement.classList.contains("dark"),
  );

  useEffect(() => {
    const el = document.documentElement;
    const sync = () => setIsDark(el.classList.contains("dark"));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(el, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  return isDark;
}

export default function MagicuiMagicCardDemo() {
  const [variant, setVariant] = useState<Variant>("gradient");
  const [email, setEmail] = useState("name@example.com");
  const [password, setPassword] = useState("••••••••");
  const [signedIn, setSignedIn] = useState(false);
  const isDark = useHtmlDark();

  const cardBody = (
    <div className="flex flex-col">
      <div className="border-b border-border p-5">
        <h3 className="text-base font-semibold tracking-tight text-foreground">Login</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter your credentials to access your account
        </p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSignedIn(true);
        }}
        className="space-y-4 p-5"
      >
        <div className="grid gap-2">
          <Label htmlFor={`magic-email-${variant}`}>Email</Label>
          <Input
            id={`magic-email-${variant}`}
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setSignedIn(false);
            }}
            placeholder="name@example.com"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor={`magic-password-${variant}`}>Password</Label>
          <Input
            id={`magic-password-${variant}`}
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setSignedIn(false);
            }}
          />
        </div>
        <div className="border-t border-border pt-4">
          <Button type="submit" className="w-full">
            {signedIn ? "Signed in ✓" : "Sign In"}
          </Button>
        </div>
      </form>
    </div>
  );

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs
        items={VARIANTS}
        value={variant}
        onChange={(v) => {
          setVariant(v);
          setSignedIn(false);
        }}
      />

      <div className="w-full max-w-sm rounded-xl shadow-sm">
        {variant === "gradient" ? (
          <MagicCard
            mode="gradient"
            gradientColor={isDark ? "#262626" : "#D9D9D955"}
            className="p-0"
          >
            {cardBody}
          </MagicCard>
        ) : (
          <MagicCard
            mode="orb"
            glowFrom="#ee4f27"
            glowTo="#6b21ef"
            glowOpacity={isDark ? 0.45 : 0.25}
            className="p-0"
          >
            {cardBody}
          </MagicCard>
        )}
      </div>
    </div>
  );
}
