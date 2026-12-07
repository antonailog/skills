// 自建仿制：参考 https://www.shadcnblocks.com/block/gallery88，不是原作代码
// 多相册凌乱白边卡堆（Spaces / People / Places）：悬停扇形散开预览，点击后照片通过共享 layoutId 发牌展开为 3 列网格，支持相册胶囊切换、单图放大预览与返回合集堆叠。
import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ArrowLeft, ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface AlbumPhoto {
  id: string;
  title: string;
  subtitle: string;
  src: string;
  fallbackBg: string;
}

interface Album {
  id: string;
  name: string;
  photos: AlbumPhoto[];
}

const u = (id: string, w = 640) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

const ALBUMS: Album[] = [
  {
    id: "spaces",
    name: "Spaces",
    photos: [
      {
        id: "sp-1",
        title: "Overhang Residence",
        subtitle: "Cantilevered concrete over coastal glass",
        src: u("photo-1600585154340-be6161a56a0c"),
        fallbackBg:
          "linear-gradient(155deg, #8ec5d6 0%, #b9dce6 48%, #d7e6ea 100%)",
      },
      {
        id: "sp-2",
        title: "Lantern Pavilion",
        subtitle: "Warm timber recessed within white stone",
        src: u("photo-1600596542815-ffad4c1539a9"),
        fallbackBg:
          "linear-gradient(155deg, #74c0db 0%, #4d7b8c 55%, #23333d 100%)",
      },
      {
        id: "sp-3",
        title: "Ember Pool House",
        subtitle: "Amber dusk reflections along still water",
        src: u("photo-1600607687939-ce8a6c25118c"),
        fallbackBg:
          "linear-gradient(155deg, #69a7b8 0%, #d98245 58%, #1e323d 100%)",
      },
      {
        id: "sp-4",
        title: "Forest Deck",
        subtitle: "Minimalist terrace nestled in cedar canopy",
        src: u("photo-1512917774080-9991f1c4c750"),
        fallbackBg:
          "linear-gradient(155deg, #3c6958 0%, #244438 60%, #152822 100%)",
      },
      {
        id: "sp-5",
        title: "Courtyard Villa",
        subtitle: "Open-air atrium washed in afternoon light",
        src: u("photo-1600566753376-12c8ab7fb75b"),
        fallbackBg:
          "linear-gradient(155deg, #bdd6f2 0%, #d8e5f5 55%, #e6d7c8 100%)",
      },
      {
        id: "sp-6",
        title: "Terrace House",
        subtitle: "Geometric plaster frames against azure sky",
        src: u("photo-1600585154526-990dced4db0d"),
        fallbackBg:
          "linear-gradient(155deg, #4db7d4 0%, #8cd0e3 52%, #efe4d8 100%)",
      },
    ],
  },
  {
    id: "people",
    name: "People",
    photos: [
      {
        id: "pe-1",
        title: "Amber Silhouette",
        subtitle: "Warm golden studio rim light portrait",
        src: u("photo-1531746020798-e6953c6e8e04"),
        fallbackBg:
          "linear-gradient(155deg, #f59e0b 0%, #d97706 52%, #451a03 100%)",
      },
      {
        id: "pe-2",
        title: "Studio Profile",
        subtitle: "Editorial monochrome contrast study",
        src: u("photo-1534528741775-53994a69daeb"),
        fallbackBg:
          "linear-gradient(155deg, #52525b 0%, #27272a 60%, #09090b 100%)",
      },
      {
        id: "pe-3",
        title: "Warm Gaze",
        subtitle: "Late sun falling across soft linen",
        src: u("photo-1507003211169-0a1dd7228f2d"),
        fallbackBg:
          "linear-gradient(155deg, #b45309 0%, #78350f 55%, #291408 100%)",
      },
      {
        id: "pe-4",
        title: "Quiet Light",
        subtitle: "Natural window portrait in calm shadows",
        src: u("photo-1517841905240-472988babdf9"),
        fallbackBg:
          "linear-gradient(155deg, #64748b 0%, #334155 55%, #0f172a 100%)",
      },
      {
        id: "pe-5",
        title: "Evening Tone",
        subtitle: "Cinematic tungsten studio mood",
        src: u("photo-1524504388940-b1c1722653e1"),
        fallbackBg:
          "linear-gradient(155deg, #9a3412 0%, #7c2d12 58%, #1c1917 100%)",
      },
      {
        id: "pe-6",
        title: "Stillness",
        subtitle: "Soft diffused daylight study",
        src: u("photo-1494790108377-be9c29b29330"),
        fallbackBg:
          "linear-gradient(155deg, #78716c 0%, #44403c 60%, #1c1917 100%)",
      },
    ],
  },
  {
    id: "places",
    name: "Places",
    photos: [
      {
        id: "pl-1",
        title: "Glacier Ridge",
        subtitle: "Monochrome ice field under storm clouds",
        src: u("photo-1464822759023-fed622ff2c3b"),
        fallbackBg:
          "linear-gradient(155deg, #18181b 0%, #52525b 52%, #d4d4d8 100%)",
      },
      {
        id: "pl-2",
        title: "Alpine Mist",
        subtitle: "Morning vapor drifting across dark peaks",
        src: u("photo-1506905925346-21bda4d32df4"),
        fallbackBg:
          "linear-gradient(155deg, #1e3a5f 0%, #475569 55%, #cbd5e1 100%)",
      },
      {
        id: "pl-3",
        title: "Emerald Valley",
        subtitle: "Highland meadows bathed in clear dawn",
        src: u("photo-1470071459604-3b5ec3a7fe05"),
        fallbackBg:
          "linear-gradient(155deg, #365314 0%, #4d7c0f 52%, #d9f99d 100%)",
      },
      {
        id: "pl-4",
        title: "Nordic Fjord",
        subtitle: "Steep granite walls over glassy water",
        src: u("photo-1501785888041-af3ef285b470"),
        fallbackBg:
          "linear-gradient(155deg, #0c4a6e 0%, #0369a1 55%, #bae6fd 100%)",
      },
      {
        id: "pl-5",
        title: "Basalt Coast",
        subtitle: "Atlantic mist against black volcanic cliffs",
        src: u("photo-1469474968028-56623f02e42e"),
        fallbackBg:
          "linear-gradient(155deg, #1e293b 0%, #475569 58%, #94a3b8 100%)",
      },
      {
        id: "pl-6",
        title: "Summit Silence",
        subtitle: "First snow along high mountain pass",
        src: u("photo-1454496522488-7a8e488e8606"),
        fallbackBg:
          "linear-gradient(155deg, #334155 0%, #64748b 50%, #e2e8f0 100%)",
      },
    ],
  },
];

// Deterministic natural pile geometry (index 0 = front card, 1..4 = underneath)
const PILE_REST = [
  { x: 0, y: 0, rotate: -6, scale: 1 },
  { x: 8, y: -3, rotate: 5, scale: 0.97 },
  { x: -7, y: 4, rotate: -8.5, scale: 0.94 },
  { x: 5, y: -7, rotate: 2.5, scale: 0.91 },
  { x: -4, y: 6, rotate: 8, scale: 0.88 },
  { x: 2, y: 2, rotate: -3, scale: 0.85 },
];

const PILE_HOVER = [
  { x: -12, y: -6, rotate: -13, scale: 1.03 },
  { x: 18, y: 3, rotate: 11, scale: 0.99 },
  { x: -18, y: 11, rotate: -18, scale: 0.95 },
  { x: 14, y: -13, rotate: 6.5, scale: 0.93 },
  { x: 22, y: 15, rotate: 17, scale: 0.9 },
  { x: -6, y: 16, rotate: -7, scale: 0.87 },
];

const SPRING_PILE = {
  type: "spring" as const,
  stiffness: 340,
  damping: 25,
  mass: 0.8,
};

const SPRING_DEAL = {
  type: "spring" as const,
  stiffness: 290,
  damping: 28,
  mass: 0.85,
};

function PhotoImage({
  photo,
  className,
}: {
  photo: AlbumPhoto;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={cn("relative h-full w-full overflow-hidden", className)}
      style={{ background: photo.fallbackBg }}
    >
      {!failed && (
        <img
          src={photo.src}
          alt={photo.title}
          draggable={false}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover select-none"
        />
      )}
    </div>
  );
}

export default function ShadcnblocksGallery88Demo() {
  const [openAlbumId, setOpenAlbumId] = useState<string | null>(null);
  const [hoveredAlbumId, setHoveredAlbumId] = useState<string | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const openAlbum = ALBUMS.find((a) => a.id === openAlbumId) ?? null;

  const handleOpenAlbum = (id: string) => {
    setHoveredAlbumId(null);
    setLightboxIdx(null);
    setOpenAlbumId(id);
  };

  const handleCloseAlbum = () => {
    setLightboxIdx(null);
    setOpenAlbumId(null);
  };

  const stepLightbox = (delta: number) => {
    if (!openAlbum || lightboxIdx === null) return;
    const n = openAlbum.photos.length;
    setLightboxIdx((lightboxIdx + delta + n) % n);
  };

  return (
    <div className="relative w-full overflow-hidden rounded-xl bg-white p-5 text-neutral-950 shadow-2xs ring-1 ring-neutral-200/80 dark:bg-neutral-950 dark:text-neutral-50 dark:ring-neutral-800 sm:p-6">
      <LayoutGroup id="shadcnblocks-gallery88">
        <AnimatePresence mode="wait" initial={false}>
          {!openAlbum ? (
            <motion.div
              key="albums-overview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="flex flex-col"
            >
              <h2 className="mb-7 text-2xl font-bold tracking-tight text-neutral-950 dark:text-neutral-50 sm:text-[28px]">
                Open an album
              </h2>

              <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-5">
                {ALBUMS.map((album) => {
                  const isHovered = hoveredAlbumId === album.id;
                  return (
                    <button
                      key={album.id}
                      type="button"
                      onClick={() => handleOpenAlbum(album.id)}
                      onMouseEnter={() => setHoveredAlbumId(album.id)}
                      onMouseLeave={() =>
                        setHoveredAlbumId((cur) =>
                          cur === album.id ? null : cur,
                        )
                      }
                      onFocus={() => setHoveredAlbumId(album.id)}
                      onBlur={() =>
                        setHoveredAlbumId((cur) =>
                          cur === album.id ? null : cur,
                        )
                      }
                      className="group flex cursor-pointer flex-col items-center focus-visible:outline-none"
                    >
                      {/* Messy white-bordered photo stack */}
                      <div className="relative mx-auto aspect-[3/3.6] w-[142px] sm:w-[152px]">
                        {[...album.photos].reverse().map((photo, revIdx) => {
                          const stackIndex = album.photos.length - 1 - revIdx;
                          const pose = isHovered
                            ? PILE_HOVER[stackIndex]
                            : PILE_REST[stackIndex];
                          return (
                            <motion.div
                              key={photo.id}
                              layoutId={`g88-card-${album.id}-${photo.id}`}
                              animate={{
                                x: pose.x,
                                y: pose.y,
                                rotate: pose.rotate,
                                scale: pose.scale,
                              }}
                              transition={SPRING_PILE}
                              style={{ zIndex: album.photos.length - stackIndex }}
                              className={cn(
                                "absolute inset-0 overflow-hidden rounded-[11px] bg-white p-[3px] shadow-[0_6px_18px_rgba(0,0,0,0.14),0_1px_3px_rgba(0,0,0,0.08)] ring-1 ring-black/6 dark:bg-neutral-900 dark:ring-white/15",
                                stackIndex === 0 &&
                                  "group-focus-visible:ring-2 group-focus-visible:ring-neutral-900 dark:group-focus-visible:ring-white",
                              )}
                            >
                              <div className="h-full w-full overflow-hidden rounded-[8px]">
                                <PhotoImage photo={photo} />
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>

                      <div className="mt-5 text-center">
                        <div className="text-[14px] font-semibold tracking-tight text-neutral-900 transition-colors group-hover:text-neutral-950 dark:text-neutral-100">
                          {album.name}
                        </div>
                        <div className="mt-0.5 text-[12px] text-neutral-500 dark:text-neutral-400">
                          {album.photos.length} photos
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="album-detail"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="flex flex-col"
            >
              {/* Top header */}
              <div className="flex items-center justify-between gap-3">
                <motion.h2
                  key={openAlbum.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  className="text-2xl font-bold tracking-tight text-neutral-950 dark:text-neutral-50 sm:text-[28px]"
                >
                  {openAlbum.name}
                </motion.h2>

                <button
                  type="button"
                  onClick={handleCloseAlbum}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 shadow-2xs transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800"
                >
                  <ArrowLeft className="size-3.5" />
                  All albums
                </button>
              </div>

              {/* Album switcher pills */}
              <div className="mt-3.5 mb-4 flex flex-wrap items-center gap-2">
                {ALBUMS.map((album) => {
                  const active = album.id === openAlbum.id;
                  return (
                    <button
                      key={album.id}
                      type="button"
                      onClick={() => handleOpenAlbum(album.id)}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1.5 rounded-full border py-1 pr-2.5 pl-1 text-xs font-medium transition-colors",
                        active
                          ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                          : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:text-neutral-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-600",
                      )}
                    >
                      <span className="size-4.5 overflow-hidden rounded-full ring-1 ring-black/10">
                        <PhotoImage photo={album.photos[0]} />
                      </span>
                      <span>{album.name}</span>
                      <span
                        className={cn(
                          "tabular-nums",
                          active
                            ? "text-white/65 dark:text-neutral-950/60"
                            : "text-neutral-400 dark:text-neutral-500",
                        )}
                      >
                        {album.photos.length}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Dealt photo grid */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {openAlbum.photos.map((photo, idx) => (
                  <motion.button
                    key={photo.id}
                    type="button"
                    layoutId={`g88-card-${openAlbum.id}-${photo.id}`}
                    initial={{ opacity: 0, scale: 0.92, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                    transition={{
                      ...SPRING_DEAL,
                      delay: idx * 0.035,
                    }}
                    whileHover={{ y: -3 }}
                    onClick={() => setLightboxIdx(idx)}
                    className="group relative aspect-[4/5] cursor-pointer overflow-hidden rounded-xl bg-neutral-100 text-left shadow-xs ring-1 ring-black/6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:bg-neutral-900 dark:ring-white/10"
                  >
                    <PhotoImage
                      photo={photo}
                      className="transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent px-3 pt-8 pb-2.5">
                      <div className="truncate text-[12px] font-medium text-white drop-shadow-2xs">
                        {photo.title}
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </LayoutGroup>

      {/* In-container photo lightbox overlay */}
      <AnimatePresence>
        {openAlbum && lightboxIdx !== null && (
          <motion.div
            key="g88-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setLightboxIdx(null)}
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 8 }}
              transition={SPRING_DEAL}
              onClick={(e) => e.stopPropagation()}
              className="relative flex w-full max-w-[320px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-white/15 dark:bg-neutral-900"
            >
              <div className="relative aspect-[4/4.4] w-full overflow-hidden">
                <PhotoImage photo={openAlbum.photos[lightboxIdx]} />
                <button
                  type="button"
                  aria-label="Close preview"
                  onClick={() => setLightboxIdx(null)}
                  className="absolute top-2.5 right-2.5 inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs transition-colors hover:bg-black/75"
                >
                  <X className="size-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() => stepLightbox(-1)}
                  className="absolute top-1/2 left-2.5 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-xs transition-colors hover:bg-black/75"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() => stepLightbox(1)}
                  className="absolute top-1/2 right-2.5 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-xs transition-colors hover:bg-black/75"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-neutral-900 dark:text-neutral-50">
                    {openAlbum.photos[lightboxIdx].title}
                  </div>
                  <div className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                    {openAlbum.photos[lightboxIdx].subtitle}
                  </div>
                </div>
                <span className="shrink-0 text-[11px] font-medium text-neutral-400 tabular-nums">
                  {lightboxIdx + 1} / {openAlbum.photos.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
