import type { ReactNode } from "react";

export type PreviewKey =
  | "blog"
  | "platform"
  | "careers"
  | "support"
  | "docs"
  | "about"
  | "help"
  | "news";

const ID_PREFIX = "shadcnblocks-navbar-mega-preview";

export function BrandCubeLogo({ className = "size-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={`${ID_PREFIX}-logo-stripes`}
          width="3"
          height="3"
          patternUnits="userSpaceOnUse"
        >
          <rect width="1.4" height="3" fill="currentColor" />
        </pattern>
      </defs>
      {/* Top striped diamond */}
      <polygon
        points="18,3 31,10.5 18,18 5,10.5"
        fill={`url(#${ID_PREFIX}-logo-stripes)`}
      />
      {/* Left solid dark facet */}
      <polygon points="5,10.5 18,18 18,33 5,25.5" fill="currentColor" />
      {/* Inner cutout accent on left-bottom */}
      <polygon
        points="9,16.5 18,21.7 18,30.5 9,25.3"
        fill="var(--background)"
      />
      {/* Right facet with bold L-frame */}
      <polygon
        points="18,18 31,10.5 31,25.5 18,33"
        fill={`url(#${ID_PREFIX}-logo-stripes)`}
      />
      <polygon
        points="27,12.8 31,10.5 31,25.5 18,33 18,28.5 27,23.2"
        fill="currentColor"
      />
    </svg>
  );
}

const ART_MAP: Record<PreviewKey, ReactNode> = {
  blog: (
    <svg viewBox="0 0 180 180" fill="none" className="size-36 text-foreground" aria-hidden="true">
      <defs>
        <pattern id={`${ID_PREFIX}-hatch-v1`} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="2.8" height="6" fill="currentColor" />
        </pattern>
      </defs>
      {/* Isometric striped cutaway cube */}
      <polygon points="90,26 144,57 90,88 36,57" fill={`url(#${ID_PREFIX}-hatch-v1)`} />
      <polygon points="36,57 90,88 90,150 36,119" fill={`url(#${ID_PREFIX}-hatch-v1)`} />
      <polygon points="56,68.5 90,88 90,126 56,106.5" fill="currentColor" />
      <polygon points="90,88 144,57 144,119 90,150" fill="var(--muted)" stroke="currentColor" strokeWidth="1.5" />
      <polygon points="128,66 144,57 144,119 90,150 90,132 128,110" fill="currentColor" />
      <polygon points="90,56 122,74.5 90,93 58,74.5" fill="var(--background)" />
      <polygon points="90,56 122,74.5 90,93 90,56" fill="var(--background)" />
      <polygon points="56,68.5 90,49 90,88 56,106.5" fill="currentColor" />
    </svg>
  ),
  platform: (
    <svg viewBox="0 0 180 180" fill="none" className="size-36 text-foreground" aria-hidden="true">
      <defs>
        <pattern
          id={`${ID_PREFIX}-hatch-diag`}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="3.5" height="8" fill="currentColor" />
        </pattern>
      </defs>
      {/* Hollow-frame isometric cube with diagonal striped left face */}
      {/* Top solid thick frame */}
      <polygon points="90,28 142,58 90,88 38,58" fill="currentColor" />
      <polygon points="90,44 118,60 90,76 62,60" fill="var(--muted)" />
      {/* Left face diagonal stripe frame */}
      <polygon points="38,58 90,88 90,148 38,118" fill={`url(#${ID_PREFIX}-hatch-diag)`} />
      <polygon points="52,78 76,92 76,126 52,112" fill="var(--muted)" />
      {/* Right clean wireframe face */}
      <polygon
        points="90,88 142,58 142,118 90,148"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <polygon
        points="103,95 130,80 130,111 103,126"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  ),
  careers: (
    <svg viewBox="0 0 180 180" fill="none" className="size-36 text-foreground" aria-hidden="true">
      <defs>
        <pattern id={`${ID_PREFIX}-hatch-v2`} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="2.4" height="6" fill="currentColor" />
        </pattern>
      </defs>
      {/* Interlocking twin isometric blocks */}
      {/* Back upper block */}
      <polygon points="74,30 116,54 74,78 32,54" fill={`url(#${ID_PREFIX}-hatch-v2)`} />
      <polygon points="32,54 74,78 74,126 32,102" fill="currentColor" />
      <polygon points="74,78 116,54 116,102 74,126" fill="var(--background)" stroke="currentColor" strokeWidth="1.5" />
      {/* Front lower offset block */}
      <polygon points="108,66 150,90 108,114 66,90" fill="currentColor" />
      <polygon points="66,90 108,114 108,154 66,130" fill="var(--background)" stroke="currentColor" strokeWidth="1.5" />
      <polygon points="108,114 150,90 150,130 108,154" fill={`url(#${ID_PREFIX}-hatch-v2)`} />
    </svg>
  ),
  support: (
    <svg viewBox="0 0 180 180" fill="none" className="size-36 text-foreground" aria-hidden="true">
      <defs>
        <pattern id={`${ID_PREFIX}-hatch-h1`} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="2.4" fill="currentColor" />
        </pattern>
      </defs>
      {/* Isometric ring / modular arch */}
      <polygon points="90,26 146,58 90,90 34,58" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <polygon points="34,58 90,90 90,152 34,120" fill={`url(#${ID_PREFIX}-hatch-h1)`} />
      <polygon points="90,90 146,58 146,120 90,152" fill="currentColor" />
      {/* Inner glowing core cube */}
      <polygon points="90,54 118,70 90,86 62,70" fill="var(--background)" stroke="currentColor" strokeWidth="1.5" />
      <polygon points="62,70 90,86 90,118 62,102" fill="currentColor" />
      <polygon points="90,86 118,70 118,102 90,118" fill="var(--background)" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ),
  docs: (
    <svg viewBox="0 0 180 180" fill="none" className="size-36 text-foreground" aria-hidden="true">
      <defs>
        <pattern id={`${ID_PREFIX}-hatch-v3`} width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="2.2" height="5" fill="currentColor" />
        </pattern>
      </defs>
      {/* Stacked isometric architectural planes */}
      {/* Bottom layer */}
      <polygon points="90,92 146,122 90,152 34,122" fill={`url(#${ID_PREFIX}-hatch-v3)`} />
      <polygon points="90,92 146,122 90,152 34,122" fill="none" stroke="currentColor" strokeWidth="1.4" />
      {/* Middle layer */}
      <polygon points="90,64 146,94 90,124 34,94" fill="var(--background)" stroke="currentColor" strokeWidth="1.5" />
      {/* Top solid layer */}
      <polygon points="90,34 146,64 90,94 34,64" fill="currentColor" />
      {/* Accent lines on top */}
      <line x1="68" y1="62" x2="96" y2="48" stroke="var(--background)" strokeWidth="3" strokeLinecap="round" />
      <line x1="78" y1="70" x2="112" y2="53" stroke="var(--background)" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
    </svg>
  ),
  about: (
    <svg viewBox="0 0 180 180" fill="none" className="size-36 text-foreground" aria-hidden="true">
      <defs>
        <pattern id={`${ID_PREFIX}-hatch-v4`} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="2.8" height="6" fill="currentColor" />
        </pattern>
      </defs>
      {/* Architectural isometric monolith cluster */}
      <polygon points="90,26 140,55 90,84 40,55" fill={`url(#${ID_PREFIX}-hatch-v4)`} />
      <polygon points="40,55 90,84 90,142 40,113" fill="currentColor" />
      <polygon points="90,84 140,55 140,113 90,142" fill={`url(#${ID_PREFIX}-hatch-v4)`} />
      {/* Cutout window on left + solid pillar right */}
      <polygon points="56,78 78,91 78,123 56,110" fill="var(--background)" />
      <polygon points="114,70 140,55 140,113 90,142 90,125 114,111" fill="currentColor" />
    </svg>
  ),
  help: (
    <svg viewBox="0 0 180 180" fill="none" className="size-36 text-foreground" aria-hidden="true">
      <defs>
        <pattern
          id={`${ID_PREFIX}-hatch-grid`}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-45)"
        >
          <rect width="3" height="8" fill="currentColor" />
        </pattern>
      </defs>
      {/* Stepped isometric prism */}
      {/* Base */}
      <polygon points="90,74 148,106 90,138 32,106" fill={`url(#${ID_PREFIX}-hatch-grid)`} />
      <polygon points="32,106 90,138 90,152 32,120" fill="currentColor" />
      <polygon points="90,138 148,106 148,120 90,152" fill="var(--background)" stroke="currentColor" strokeWidth="1.5" />
      {/* Upper tower */}
      <polygon points="90,32 126,53 90,74 54,53" fill="currentColor" />
      <polygon points="54,53 90,74 90,116 54,95" fill="var(--background)" stroke="currentColor" strokeWidth="1.5" />
      <polygon points="90,74 126,53 126,95 90,116" fill={`url(#${ID_PREFIX}-hatch-grid)`} />
    </svg>
  ),
  news: (
    <svg viewBox="0 0 180 180" fill="none" className="size-36 text-foreground" aria-hidden="true">
      <defs>
        <pattern id={`${ID_PREFIX}-hatch-news`} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="2.6" height="6" fill="currentColor" />
        </pattern>
      </defs>
      {/* Split diagonal prism */}
      <polygon points="90,26 144,57 90,88 36,57" fill="var(--background)" stroke="currentColor" strokeWidth="1.5" />
      <polygon points="90,26 144,57 90,88" fill={`url(#${ID_PREFIX}-hatch-news)`} />
      <polygon points="36,57 90,88 90,150 36,119" fill="currentColor" />
      <polygon points="90,88 144,57 144,119 90,150" fill="var(--background)" stroke="currentColor" strokeWidth="1.5" />
      {/* Inner floating diamond */}
      <polygon points="90,62 114,76 90,90 66,76" fill="currentColor" />
      <polygon points="106,96 132,81 132,110 106,125" fill={`url(#${ID_PREFIX}-hatch-news)`} />
    </svg>
  ),
};

export function PreviewIllustration({ previewKey }: { previewKey: PreviewKey }) {
  return <>{ART_MAP[previewKey]}</>;
}
