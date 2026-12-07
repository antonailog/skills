// 来源：https://uselayouts.com/docs/components/photo-albums （registry photo-albums.json），许可证 MIT（iurvish/uselayouts）
// 移植：保留 4 组斜叠相册（-14° / 14° / 0° 旋转、悬停微扇开）、点击经共享 layoutId 展开成照片详情网格与返回收拢；
// 适配 560px 迷你应用框上下留白，使 4 组斜叠相册完整同屏可见且详情网格可独立滚动；23 张图改为离线内联 SVG 作品集。
import { useId, useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { COLLECTIONS, type Collection } from "./artwork";

const transition = {
  type: "spring" as const,
  stiffness: 280,
  damping: 32,
  mass: 1,
};

export default function Demo() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const layoutGroupId = useId();
  const selectedCollection = COLLECTIONS.find((c) => c.id === selectedId);

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div className="flex h-full min-h-0 w-full flex-col items-center overflow-x-hidden px-8 py-6 font-sans text-foreground">
        <LayoutGroup id={`uselayouts-albums-${layoutGroupId}`}>
          <div
            className={cn(
              "flex min-h-0 w-full flex-col",
              selectedId ? "max-w-md flex-1" : "my-auto max-w-lg",
            )}
          >
            {selectedCollection ? (
              <ExpandedAlbum
                collection={selectedCollection}
                scope={layoutGroupId}
                onBack={() => setSelectedId(null)}
              />
            ) : (
              <div className="grid grid-cols-2 gap-x-12 gap-y-8">
                {COLLECTIONS.map((collection) => (
                  <CollectionCard
                    key={collection.id}
                    collection={collection}
                    scope={layoutGroupId}
                    onClick={() => setSelectedId(collection.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </LayoutGroup>
      </div>
    </div>
  );
}

function ExpandedAlbum({
  collection,
  scope,
  onBack,
}: {
  collection: Collection;
  scope: string;
  onBack: () => void;
}) {
  const stacked = new Set(collection.photos.slice(0, 3).map((photo) => photo.id));

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 flex-col gap-3 pb-4">
        <button
          type="button"
          onClick={onBack}
          className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-muted text-foreground transition-transform duration-150 ease-out active:scale-[0.96]"
        >
          <ChevronLeft size={22} strokeWidth={2.5} />
          <span className="sr-only">Go back</span>
        </button>

        <motion.h2
          layoutId={`${scope}-title-${collection.id}`}
          className="text-2xl leading-tight font-medium tracking-tight text-balance text-foreground"
          transition={transition}
        >
          {collection.title}
        </motion.h2>
      </div>

      <div className="min-h-0 flex-1 overflow-x-visible overflow-y-auto overscroll-contain pr-1">
        <div className="grid grid-cols-2 gap-5 pb-3">
          {collection.photos.map((photo) => (
            <motion.div
              key={photo.id}
              layoutId={`${scope}-photo-${photo.id}`}
              className="aspect-square overflow-visible rounded-2xl bg-muted ring-1 ring-border"
              initial={stacked.has(photo.id) ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={transition}
            >
              <img
                src={photo.src}
                alt={`${collection.title} ${photo.id}`}
                className="h-full w-full rounded-2xl object-cover"
              />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CollectionCard({
  collection,
  scope,
  onClick,
}: {
  collection: Collection;
  scope: string;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      className="group flex cursor-pointer flex-col items-center outline-none select-none"
    >
      <div className="relative mb-2 flex h-40 w-full items-center justify-center overflow-visible">
        {collection.photos.slice(0, 3).map((photo, i) => {
          const rotations = [-14, 14, 0];
          const yOffsets = [-2, -2, 0];

          return (
            <motion.div
              key={photo.id}
              layoutId={`${scope}-photo-${photo.id}`}
              className="absolute h-32 w-32 overflow-visible rounded-3xl bg-muted shadow-sm ring-1 ring-border"
              animate={{ rotate: rotations[i] }}
              whileHover={{
                scale: 1.05,
                y: yOffsets[i] - 5,
                transition: { duration: 0.2 },
              }}
              transition={transition}
            >
              <img
                src={photo.src}
                alt=""
                className="pointer-events-none h-full w-full rounded-3xl object-cover select-none"
              />
            </motion.div>
          );
        })}
      </div>
      <motion.h3
        layoutId={`${scope}-title-${collection.id}`}
        className="px-2 text-center text-base font-medium tracking-tight text-foreground"
        transition={transition}
      >
        {collection.title}
      </motion.h3>
    </motion.button>
  );
}
