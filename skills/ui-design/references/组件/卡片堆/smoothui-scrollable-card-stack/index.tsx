// Source: https://smoothui.dev/docs/components/scrollable-card-stack | License: MIT
// Adapted for candidate preview: mapped SmoothUI --brand token (oklch(0.72 0.2 352.53)) inline, replaced max-w-[100vw] with max-w-full, and provided 5 curated creator cards with reliable imagery.
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import ScrollableCardStack, { type CardItem } from "./scrollable-card-stack";

function avatarDataUri(initials: string, bg: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect width="40" height="40" rx="20" fill="${bg}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="14" font-weight="600">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const DEMO_ITEMS: CardItem[] = [
  {
    id: "card-1",
    name: "Eduardo Calvo",
    handle: "@educalvolpz",
    href: "https://smoothui.dev/docs/components/scrollable-card-stack",
    avatar: avatarDataUri("EC", "#e11d48"),
    image:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Abstract iridescent waves",
  },
  {
    id: "card-2",
    name: "Mina Park",
    handle: "@minapark_ui",
    href: "https://smoothui.dev/docs/components/scrollable-card-stack",
    avatar: avatarDataUri("MP", "#2563eb"),
    image:
      "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Luminous 3D ribbon form",
  },
  {
    id: "card-3",
    name: "Lucas Meyer",
    handle: "@lucasmeyer",
    href: "https://smoothui.dev/docs/components/scrollable-card-stack",
    avatar: avatarDataUri("LM", "#d97706"),
    image:
      "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Painterly botanical still life",
  },
  {
    id: "card-4",
    name: "Nadia Chen",
    handle: "@nadiachen",
    href: "https://smoothui.dev/docs/components/scrollable-card-stack",
    avatar: avatarDataUri("NC", "#059669"),
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Minimalist architectural pavilion",
  },
  {
    id: "card-5",
    name: "Sora Takahashi",
    handle: "@sora_motion",
    href: "https://smoothui.dev/docs/components/scrollable-card-stack",
    avatar: avatarDataUri("ST", "#7c3aed"),
    image:
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Starlit alpine ridge",
  },
];

export default function ScrollableCardStackDemo() {
  const [resetKey, setResetKey] = useState(0);

  return (
    <div className="flex w-full flex-col items-center gap-2 py-1">
      <ScrollableCardStack
        key={resetKey}
        items={DEMO_ITEMS}
        cardHeight={290}
        perspective={1000}
        transitionDuration={180}
        className="w-full"
      />
      <div className="flex items-center justify-center gap-3 text-xs text-muted-foreground">
        <span>在卡面滚轮、触控上下滑、点圆点或聚焦按 ↑↓ 切卡</span>
        <button
          type="button"
          onClick={() => setResetKey((k) => k + 1)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent"
        >
          <RotateCcw className="size-3" />
          重置
        </button>
      </div>
    </div>
  );
}
