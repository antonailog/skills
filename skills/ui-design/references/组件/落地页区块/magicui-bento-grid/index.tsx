// 来源：https://magicui.design/docs/components/bento-grid （registry https://magicui.design/r/bento-grid.json、bento-demo.json）· 许可证：MIT（magicuidesign/magicui）
// 移植：保留原作 3 列不对称 BentoGrid / BentoCard 与悬停标题上移 + CTA 滑入动效，并完整还原 4 张卡片内嵌活体微演示（Marquee 文件滚动、AnimatedList 实时通知流、AnimatedBeam 多端集成光束、可交互日历）；按 560px 迷你应用框调整行高为 auto-rows-[15.25rem] 实现两行一屏全览，图标改用 lucide-react / @tabler/icons-react。
import { useState } from "react";
import { Bell, Calendar, FileText, Share2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { BentoCard, BentoGrid } from "./bento-grid";
import {
  AnimatedBeamMultipleOutputDemo,
  AnimatedListDemo,
  MiniCalendar,
} from "./bento-widgets";
import { Marquee } from "./marquee";

const files = [
  {
    name: "bitcoin.pdf",
    body: "Bitcoin is a cryptocurrency invented in 2008 by an unknown person or group of people using the name Satoshi Nakamoto.",
  },
  {
    name: "finances.xlsx",
    body: "A spreadsheet or worksheet is a file made of rows and columns that help sort data, arrange data easily, and calculate numerical data.",
  },
  {
    name: "logo.svg",
    body: "Scalable Vector Graphics is an Extensible Markup Language-based vector image format for two-dimensional graphics with support for interactivity and animation.",
  },
  {
    name: "keys.gpg",
    body: "GPG keys are used to encrypt and decrypt email, files, directories, and whole disk partitions and to authenticate messages.",
  },
  {
    name: "seed.txt",
    body: "A seed phrase, seed recovery phrase or backup seed phrase is a list of words which store all the information needed to recover Bitcoin funds on-chain.",
  },
];

export default function MagicuiBentoGridDemo() {
  const [clickedCard, setClickedCard] = useState<string | null>(null);

  const features = [
    {
      Icon: FileText,
      name: "Save your files",
      description: "We automatically save your files as you type.",
      href: "#",
      cta: "Learn more",
      className: "col-span-3 lg:col-span-1",
      background: (
        <Marquee
          pauseOnHover
          className="absolute top-6 [mask-image:linear-gradient(to_top,transparent_40%,#000_100%)] [--duration:20s]"
        >
          {files.map((f, idx) => (
            <figure
              key={idx}
              className={cn(
                "relative w-32 cursor-pointer overflow-hidden rounded-xl border p-3.5",
                "border-gray-950/[.1] bg-gray-950/[.01] hover:bg-gray-950/[.05]",
                "dark:border-gray-50/[.1] dark:bg-gray-50/[.10] dark:hover:bg-gray-50/[.15]",
                "transform-gpu blur-[1px] transition-all duration-300 ease-out hover:[filter:blur(0)]"
              )}
            >
              <div className="flex flex-row items-center gap-2">
                <div className="flex flex-col">
                  <figcaption className="text-xs font-medium dark:text-white">
                    {f.name}
                  </figcaption>
                </div>
              </div>
              <blockquote className="mt-1.5 line-clamp-4 text-[11px] leading-snug text-muted-foreground">
                {f.body}
              </blockquote>
            </figure>
          ))}
        </Marquee>
      ),
    },
    {
      Icon: Bell,
      name: "Notifications",
      description: "Get notified when something happens.",
      href: "#",
      cta: "Learn more",
      className: "col-span-3 lg:col-span-2",
      background: (
        <AnimatedListDemo className="absolute top-1 right-2 h-[220px] w-full scale-75 border-none [mask-image:linear-gradient(to_top,transparent_14%,#000_100%)] transition-all duration-300 ease-out group-hover:scale-85" />
      ),
    },
    {
      Icon: Share2,
      name: "Integrations",
      description: "Supports 100+ integrations and counting.",
      href: "#",
      cta: "Learn more",
      className: "col-span-3 lg:col-span-2",
      background: (
        <AnimatedBeamMultipleOutputDemo className="absolute top-1 right-2 h-[210px] border-none [mask-image:linear-gradient(to_top,transparent_10%,#000_100%)] transition-all duration-300 ease-out group-hover:scale-105" />
      ),
    },
    {
      Icon: Calendar,
      name: "Calendar",
      description: "Use the calendar to filter your files by date.",
      href: "#",
      cta: "Learn more",
      className: "col-span-3 lg:col-span-1",
      background: (
        <MiniCalendar className="absolute top-4 right-2 origin-top-right scale-75 [mask-image:linear-gradient(to_top,transparent_32%,#000_100%)] transition-all duration-300 ease-out group-hover:scale-85" />
      ),
    },
  ];

  return (
    <div className="flex w-full flex-col gap-3">
      {clickedCard && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>已点击卡片 CTA：「{clickedCard} → Learn more」</span>
          <button
            type="button"
            onClick={() => setClickedCard(null)}
            className="cursor-pointer underline hover:text-foreground"
          >
            清除提示
          </button>
        </div>
      )}
      <div className="relative h-[560px] w-full overflow-y-auto rounded-xl border bg-background p-5">
        <BentoGrid className="auto-rows-[15.25rem]">
          {features.map((feature, idx) => (
            <BentoCard
              key={idx}
              {...feature}
              onCtaClick={(name) => setClickedCard(name)}
            />
          ))}
        </BentoGrid>
      </div>
    </div>
  );
}
