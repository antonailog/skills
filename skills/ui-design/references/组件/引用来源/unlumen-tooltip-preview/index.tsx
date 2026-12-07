// 来源：https://unlumen-ui.com/docs/ui/unlumen/tooltip-preview | 许可证：MIT（leovvx/unlumen-ui-docs）
// 移植调整：OG 大图与 favicon 改为内联 SVG data URI，确保单文件离线可看且无外链 404 报错；Motion 项省略 OG 图与 favicon 以同时展示无图模式与首字母回退态；补充组件卸载时的定时器清理。

import { TooltipPreview } from "./tooltip-preview";

function svgDataUri(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const NEXTJS_OG = svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="256" viewBox="0 0 512 256">
  <defs>
    <radialGradient id="ng" cx="50%" cy="0%" r="85%">
      <stop offset="0%" stop-color="#27272a"/>
      <stop offset="100%" stop-color="#09090b"/>
    </radialGradient>
  </defs>
  <rect width="512" height="256" fill="url(#ng)"/>
  <g stroke="#27272a" stroke-width="1" opacity="0.6">
    <line x1="0" y1="64" x2="512" y2="64"/>
    <line x1="0" y1="128" x2="512" y2="128"/>
    <line x1="0" y1="192" x2="512" y2="192"/>
    <line x1="128" y1="0" x2="128" y2="256"/>
    <line x1="256" y1="0" x2="256" y2="256"/>
    <line x1="384" y1="0" x2="384" y2="256"/>
  </g>
  <text x="256" y="118" text-anchor="middle" font-family="ui-sans-serif,system-ui,sans-serif" font-size="44" font-weight="800" letter-spacing="-1.5" fill="#ffffff">NEXT.js</text>
  <text x="256" y="156" text-anchor="middle" font-family="ui-sans-serif,system-ui,sans-serif" font-size="16" fill="#a1a1aa">The React Framework for the Web</text>
</svg>`);

const NEXTJS_FAVICON = svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
  <circle cx="16" cy="16" r="15" fill="#09090b"/>
  <path d="M11 22V10h2.2l8.6 11.4V10h2v12h-2.1L13 10.6V22H11z" fill="#ffffff"/>
</svg>`);

const TAILWIND_OG = svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="256" viewBox="0 0 512 256">
  <defs>
    <linearGradient id="tg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#082f49"/>
    </linearGradient>
  </defs>
  <rect width="512" height="256" fill="url(#tg)"/>
  <circle cx="420" cy="40" r="110" fill="#38bdf8" fill-opacity="0.16"/>
  <path d="M236 92c3.2-12.8 11.2-19.2 24-19.2 19.2 0 21.6 14.4 31.2 16.8 6.4 1.6 12-0.8 16.8-7.2-3.2 12.8-11.2 19.2-24 19.2-19.2 0-21.6-14.4-31.2-16.8-6.4-1.6-12 0.8-16.8 7.2zm-24 28.8c3.2-12.8 11.2-19.2 24-19.2 19.2 0 21.6 14.4 31.2 16.8 6.4 1.6 12-0.8 16.8-7.2-3.2 12.8-11.2 19.2-24 19.2-19.2 0-21.6-14.4-31.2-16.8-6.4-1.6-12 0.8-16.8 7.2z" fill="#38bdf8"/>
  <text x="256" y="168" text-anchor="middle" font-family="ui-sans-serif,system-ui,sans-serif" font-size="26" font-weight="700" fill="#f8fafc">Tailwind CSS</text>
  <text x="256" y="196" text-anchor="middle" font-family="ui-sans-serif,system-ui,sans-serif" font-size="14" fill="#94a3b8">Rapidly build modern websites without leaving HTML</text>
</svg>`);

const TAILWIND_FAVICON = svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="6" fill="#0f172a"/>
  <path d="M16 9.5c-3.5 0-5.7 1.7-6.6 5.2 1.3-1.7 2.9-2.4 4.6-2 1 .2 1.7 1 2.5 1.8 1.3 1.3 2.8 2.8 6 2.8 3.5 0 5.7-1.7 6.6-5.2-1.3 1.7-2.9 2.4-4.6 2-1-.2-1.7-1-2.5-1.8-1.3-1.3-2.8-2.8-6-2.8zM9.4 17.3c-3.5 0-5.7 1.7-6.6 5.2 1.3-1.7 2.9-2.4 4.6-2 1 .2 1.7 1 2.5 1.8 1.3 1.3 2.8 2.8 6 2.8 3.5 0 5.7-1.7 6.6-5.2-1.3 1.7-2.9 2.4-4.6 2-1-.2-1.7-1-2.5-1.8-1.3-1.3-2.8-2.8-6-2.8z" fill="#38bdf8"/>
</svg>`);

export default function UnlumenTooltipPreviewDemo() {
  return (
    <div className="mx-auto flex min-h-[22rem] max-w-sm flex-col items-center justify-center gap-6 px-6 pt-44 pb-8 text-center text-sm leading-relaxed text-muted-foreground">
      <p>
        Built with{" "}
        <TooltipPreview
          href="https://nextjs.org"
          title="Next.js"
          description="The React framework for the web. Used by the largest companies, Next.js enables you to create high-quality web applications."
          image={NEXTJS_OG}
          favicon={NEXTJS_FAVICON}
          className="font-medium text-foreground"
        >
          Next.js
        </TooltipPreview>{" "}
        and styled with{" "}
        <TooltipPreview
          href="https://tailwindcss.com"
          title="Tailwind CSS"
          description="A utility-first CSS framework packed with classes that can be composed to build any design, directly in your markup."
          image={TAILWIND_OG}
          favicon={TAILWIND_FAVICON}
          className="font-medium text-foreground"
        >
          Tailwind CSS
        </TooltipPreview>
        {". "}Animated with{" "}
        <TooltipPreview
          href="https://motion.dev"
          title="Motion"
          description="Motion is the only animation library with a hybrid engine, combining the power of JavaScript animations with the performance of native browser APIs."
          className="font-medium text-foreground"
        >
          Motion
        </TooltipPreview>
        .
      </p>
    </div>
  );
}
