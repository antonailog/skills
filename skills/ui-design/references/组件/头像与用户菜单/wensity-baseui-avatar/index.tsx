// 来源：https://ui.wensity.com/primitives/avatar （wensity/registry） · 许可证：MIT（wensity/registry LICENSE）
// 移植：完整保留 @base-ui/react/avatar 底座、尺寸阶梯、在线脉冲/忙碌/离开/离线状态点、色系首字母与图标回退、AvatarGroup(+N 悬停名牌) 及 AvatarUpload 相机编辑态；framer-motion 改为 motion/react，Wensity 原始 --primitive-* 令牌、overlay 表面样式与脉冲 keyframe 收窄进 wensity-baseui-avatar.css 作用域。
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupItem,
  AvatarImage,
  AvatarUpload,
  type AvatarSize,
  type AvatarStatus,
} from "./avatar";
import "./wensity-baseui-avatar.css";

function portraitSvg(bg1: string, bg2: string, skin: string, hair: string, shirt: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs><rect width="96" height="96" fill="url(#g)"/><path d="M18 96c4-19 16-28 30-28s26 9 30 28z" fill="${shirt}"/><rect x="41" y="54" width="14" height="16" rx="6" fill="${skin}"/><circle cx="48" cy="40" r="18" fill="${skin}"/><path d="M29 38c0-13 8-22 19-22s19 9 19 22c-4-6-10-9-19-9s-15 3-19 9z" fill="${hair}"/><circle cx="42" cy="41" r="2.1" fill="#18181b"/><circle cx="54" cy="41" r="2.1" fill="#18181b"/><path d="M43 49q5 4 10 0" fill="none" stroke="#18181b" stroke-width="2" stroke-linecap="round"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const PORTRAITS = [
  portraitSvg("#dbeafe", "#93c5fd", "#f5d0b5", "#1e293b", "#2563eb"),
  portraitSvg("#d1fae5", "#6ee7b7", "#e8b896", "#3f2d24", "#047857"),
  portraitSvg("#fef3c7", "#fcd34d", "#d49c74", "#1f2937", "#b45309"),
  portraitSvg("#ede9fe", "#c4b5fd", "#f3cfb8", "#4c1d95", "#6d28d9"),
  portraitSvg("#ffe4e6", "#fda4af", "#c68c65", "#27272a", "#be123c"),
];

const BROKEN_DATA_URI = "data:image/png;base64,AAAA";

const MEMBERS = [
  { name: "Elena Rostova", status: "online" as AvatarStatus, src: PORTRAITS[0] },
  { name: "Marcus Chen", status: "busy" as AvatarStatus, src: PORTRAITS[1] },
  { name: "Sora Tanaka", status: "away" as AvatarStatus, src: PORTRAITS[2] },
  { name: "Noah Patel", status: "offline" as AvatarStatus, src: PORTRAITS[3] },
  { name: "Clara Jensen", status: "online" as AvatarStatus, src: undefined },
  { name: "Devon Brooks", status: "online" as AvatarStatus, src: PORTRAITS[4] },
];

const VARIANTS = [
  { key: "states", label: "尺寸与状态" },
  { key: "group", label: "叠放组 +N" },
  { key: "upload", label: "相机编辑" },
] as const;

type TabKey = (typeof VARIANTS)[number]["key"];

export default function Demo() {
  const [tab, setTab] = useState<TabKey>("states");
  const [simulateBroken, setSimulateBroken] = useState(false);
  const [groupSize, setGroupSize] = useState<AvatarSize>("md");
  const [groupMax, setGroupMax] = useState(4);
  const [uploadSrc, setUploadSrc] = useState<string | null>(PORTRAITS[0]);
  const [uploadedName, setUploadedName] = useState<string | null>(null);

  return (
    <div className="wensity-baseui-avatar-scope mx-auto flex w-full max-w-lg flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={tab} onChange={setTab} />

      <div className="flex w-full flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-xs">
        {tab === "states" && (
          <>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  五档尺寸（xs / sm / md / lg / xl）· 悬停显示名牌
                </span>
              </div>
              <div className="flex flex-wrap items-end gap-4 pt-3">
                {(["xs", "sm", "md", "lg", "xl"] as const).map((sz, i) => (
                  <div key={sz} className="flex flex-col items-center gap-1.5">
                    <Avatar
                      size={sz}
                      status={i === 2 ? "online" : null}
                      tooltip={`${MEMBERS[i].name} (${sz})`}
                    >
                      <AvatarImage
                        src={simulateBroken ? BROKEN_DATA_URI : PORTRAITS[i]}
                        alt={MEMBERS[i].name}
                      />
                      <AvatarFallback>{MEMBERS[i].name}</AvatarFallback>
                    </Avatar>
                    <span className="font-mono text-[10px] text-muted-foreground">{sz}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="h-px bg-border" />

            <div className="space-y-2.5">
              <span className="text-xs font-medium text-muted-foreground">
                在线状态点（online 脉冲 / busy / away / offline）
              </span>
              <div className="flex flex-wrap items-center gap-5 pt-1">
                {(
                  [
                    { status: "online", label: "Online", name: "Elena Rostova", src: PORTRAITS[0] },
                    { status: "busy", label: "Busy", name: "Marcus Chen", src: PORTRAITS[1] },
                    { status: "away", label: "Away", name: "Sora Tanaka", src: PORTRAITS[2] },
                    { status: "offline", label: "Offline", name: "Noah Patel", src: PORTRAITS[3] },
                  ] as const
                ).map((item) => (
                  <div key={item.status} className="flex items-center gap-2">
                    <Avatar size="md" status={item.status} tooltip={`${item.name} · ${item.label}`}>
                      <AvatarImage
                        src={simulateBroken ? BROKEN_DATA_URI : item.src}
                        alt={item.name}
                      />
                      <AvatarFallback>{item.name}</AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-muted-foreground">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="h-px bg-border" />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-2">
                <span className="block text-xs font-medium text-muted-foreground">
                  稳定色系首字母与人形图标回退
                </span>
                <div className="flex items-center gap-2.5">
                  {["Ava Lin", "Ben Ko", "Cara Diaz", "Dan Wu", "Eva Ray"].map((name) => (
                    <Avatar key={name} size="sm" tooltip={name}>
                      <AvatarFallback>{name}</AvatarFallback>
                    </Avatar>
                  ))}
                  <Avatar size="sm" tooltip="匿名访客">
                    <AvatarFallback />
                  </Avatar>
                </div>
              </div>
              <Button
                size="sm"
                variant={simulateBroken ? "default" : "outline"}
                onClick={() => setSimulateBroken((v) => !v)}
              >
                {simulateBroken ? "恢复正常图片" : "模拟图片加载失败"}
              </Button>
            </div>
          </>
        )}

        {tab === "group" && (
          <div className="flex flex-col items-center gap-5 py-4">
            <p className="text-xs text-muted-foreground">
              悬停头像或 +N 圆标触发 Base UI 名牌浮层，不推移堆叠布局
            </p>
            <div className="flex min-h-[84px] items-center justify-center pt-4">
              <AvatarGroup max={groupMax} size={groupSize}>
                {MEMBERS.map((m) => (
                  <AvatarGroupItem key={m.name} name={m.name}>
                    <Avatar status={m.status === "online" ? "online" : null}>
                      {m.src && <AvatarImage src={m.src} alt={m.name} />}
                      <AvatarFallback>{m.name}</AvatarFallback>
                    </Avatar>
                  </AvatarGroupItem>
                ))}
              </AvatarGroup>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">尺寸</span>
                {(["sm", "md", "lg"] as const).map((sz) => (
                  <Button
                    key={sz}
                    size="sm"
                    variant={groupSize === sz ? "default" : "outline"}
                    className="h-7 px-2.5 text-xs"
                    onClick={() => setGroupSize(sz)}
                  >
                    {sz}
                  </Button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">显示上限</span>
                {[3, 4, 5].map((n) => (
                  <Button
                    key={n}
                    size="sm"
                    variant={groupMax === n ? "default" : "outline"}
                    className="h-7 px-2.5 text-xs"
                    onClick={() => setGroupMax(n)}
                  >
                    {n}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "upload" && (
          <div className="flex flex-col items-center gap-5 py-3">
            <p className="text-xs text-muted-foreground">
              悬停出现半透明相机遮罩，点击可选择本地图片即时预览
            </p>
            <div className="flex items-center gap-6">
              <AvatarUpload
                size="xl"
                src={uploadSrc}
                initials="Elena Rostova"
                onChange={(file) => setUploadedName(file ? file.name : null)}
              />
              <AvatarUpload
                size="lg"
                src={null}
                initials="Marcus Chen"
                onChange={(file) => setUploadedName(file ? file.name : null)}
              />
              <AvatarUpload size="md" src={null} disabled uploadLabel="Disabled avatar upload" />
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {PORTRAITS.slice(0, 3).map((src, idx) => (
                <Button
                  key={idx}
                  size="sm"
                  variant={uploadSrc === src ? "default" : "outline"}
                  className="h-7 px-2.5 text-xs"
                  onClick={() => {
                    setUploadSrc(src);
                    setUploadedName(`preset-${idx + 1}.svg`);
                  }}
                >
                  预设图 {idx + 1}
                </Button>
              ))}
              <Button
                size="sm"
                variant="ghost"
                className="h-7 px-2.5 text-xs"
                onClick={() => {
                  setUploadSrc(null);
                  setUploadedName(null);
                }}
              >
                清空回退首字母
              </Button>
            </div>
            {uploadedName && (
              <p className="text-xs text-muted-foreground">当前图片：{uploadedName}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
