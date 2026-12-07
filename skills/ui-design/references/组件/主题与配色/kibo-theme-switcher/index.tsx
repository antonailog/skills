// 来源：https://www.kibo-ui.com/components/theme-switcher（MIT，haydenbleasel/kibo）
// 移植说明：用内置 useControllableState 替代未单独安装的 @radix-ui/react-use-controllable-state，用 useId() 隔离 layoutId 避免多实例冲突；Demo 在局部预览卡片内应用明暗变量实时展示 System / Light / Dark 三态效果。

import { type CSSProperties, useEffect, useState } from "react";
import { ThemeSwitcher, type ThemeMode } from "./theme-switcher";

const LIGHT_VARS = {
  "--background": "oklch(1 0 0)",
  "--foreground": "oklch(0.145 0 0)",
  "--secondary": "oklch(0.95 0 0)",
  "--muted-foreground": "oklch(0.556 0 0)",
  "--border": "oklch(0.88 0 0)",
} as CSSProperties;

const DARK_VARS = {
  "--background": "oklch(0.145 0 0)",
  "--foreground": "oklch(0.985 0 0)",
  "--secondary": "oklch(0.269 0 0)",
  "--muted-foreground": "oklch(0.708 0 0)",
  "--border": "oklch(1 0 0 / 14%)",
} as CSSProperties;

const MODE_LABELS: Record<ThemeMode, string> = {
  system: "跟随系统 (System)",
  light: "浅色模式 (Light)",
  dark: "深色模式 (Dark)",
};

export default function KiboThemeSwitcherDemo() {
  const [theme, setTheme] = useState<ThemeMode>("system");
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystemDark(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const isDarkPreview = theme === "dark" || (theme === "system" && systemDark);

  return (
    <div
      style={isDarkPreview ? DARK_VARS : LIGHT_VARS}
      className="mx-auto flex w-full max-w-md flex-col items-center gap-5 rounded-xl border border-border bg-background px-6 py-10 text-foreground shadow-xs transition-colors duration-300"
    >
      <ThemeSwitcher defaultValue="system" value={theme} onChange={setTheme} />

      <div className="flex flex-col items-center gap-1 text-center">
        <p className="text-sm font-medium">{MODE_LABELS[theme]}</p>
        <p className="text-xs text-muted-foreground">
          {theme === "system"
            ? `当前系统偏好：${systemDark ? "深色" : "浅色"} · 点击图标弹性滑移切换`
            : "受控三态胶囊 · 弹簧背板平滑过渡"}
        </p>
      </div>
    </div>
  );
}
