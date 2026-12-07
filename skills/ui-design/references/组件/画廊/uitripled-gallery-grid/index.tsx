// 来源：https://ui.tripled.work/components/gallery-grid-block | 许可证：MIT (https://github.com/moumen-soliman/uitripled/blob/main/LICENSE)
// 移植修改：framer-motion 改为 motion/react；复用了仓库内置的 Badge/Button 并内联轻量 Card 容器；将大图灯箱由 fixed inset-0 改为相对 1500×560 迷你应用框的 absolute inset-0，并将深色遮罩内文字调整为高对比白色以兼容浅色模式；微调头部间距与卡片比例以完整呈现 3×2 图墙。

import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Grid, X, ZoomIn } from "lucide-react";
import { type KeyboardEvent, useState } from "react";

const galleryImages = [
  {
    id: 1,
    url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80&auto=format&fit=crop",
    title: "Abstract Architecture",
    category: "Architecture",
  },
  {
    id: 2,
    url: "https://images.unsplash.com/photo-1618556450994-a6a128ef0d9d?w=800&q=80&auto=format&fit=crop",
    title: "Modern Design",
    category: "Design",
  },
  {
    id: 3,
    url: "https://images.unsplash.com/photo-1618005198919-d3d4b5a92ead?w=800&q=80&auto=format&fit=crop",
    title: "Urban Landscape",
    category: "Nature",
  },
  {
    id: 4,
    url: "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=800&q=80&auto=format&fit=crop",
    title: "Digital Art",
    category: "Art",
  },
  {
    id: 5,
    url: "https://images.unsplash.com/photo-1618556450991-2f1af64e8191?w=800&q=80&auto=format&fit=crop",
    title: "Creative Space",
    category: "Architecture",
  },
  {
    id: 6,
    url: "https://images.unsplash.com/photo-1618005198919-d3d4b5a92ead?w=800&q=80&auto=format&fit=crop",
    title: "Minimalist View",
    category: "Design",
  },
];

export function GalleryGridBlock() {
  const [selectedImage, setSelectedImage] = useState<number | null>(null);
  const [filter, setFilter] = useState<string>("All");

  const categories = [
    "All",
    ...new Set(galleryImages.map((img) => img.category)),
  ];

  const filteredImages =
    filter === "All"
      ? galleryImages
      : galleryImages.filter((img) => img.category === filter);

  const handleNext = () => {
    if (selectedImage !== null) {
      const currentIndex = galleryImages.findIndex(
        (img) => img.id === selectedImage,
      );
      const nextIndex = (currentIndex + 1) % galleryImages.length;
      setSelectedImage(galleryImages[nextIndex].id);
    }
  };

  const handlePrev = () => {
    if (selectedImage !== null) {
      const currentIndex = galleryImages.findIndex(
        (img) => img.id === selectedImage,
      );
      const prevIndex =
        (currentIndex - 1 + galleryImages.length) % galleryImages.length;
      setSelectedImage(galleryImages[prevIndex].id);
    }
  };

  const selectedImageData = galleryImages.find(
    (img) => img.id === selectedImage,
  );

  const handleCardKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
    imageId: number,
  ) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setSelectedImage(imageId);
    }
  };

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <section
        className="h-full w-full overflow-y-auto px-6 py-5"
        aria-labelledby="uitripled-gallery-heading"
      >
        <div className="mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-4 text-center"
            role="region"
            aria-labelledby="uitripled-gallery-heading"
          >
            <Badge className="mb-2" variant="secondary">
              <Grid className="mr-1 h-3 w-3" />
              Gallery
            </Badge>
            <h2
              id="uitripled-gallery-heading"
              className="mb-1 text-2xl font-bold tracking-tight"
            >
              Our Portfolio
            </h2>
            <p className="mx-auto max-w-2xl text-sm text-muted-foreground">
              Explore our collection of stunning visuals and creative work
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-4 flex flex-wrap justify-center gap-2"
            role="group"
            aria-label="Gallery categories"
          >
            {categories.map((category) => (
              <Button
                key={category}
                variant={filter === category ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter(category)}
                aria-pressed={filter === category}
                className="cursor-pointer"
              >
                {category}
              </Button>
            ))}
          </motion.div>

          <motion.div
            layout
            className="grid grid-cols-2 gap-4 sm:grid-cols-3"
            role="list"
            aria-label="Gallery items"
          >
            <AnimatePresence mode="popLayout">
              {filteredImages.map((image, index) => (
                <motion.div
                  key={image.id}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.3, delay: index * 0.04 }}
                  role="listitem"
                >
                  <div
                    className="group relative cursor-pointer overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm transition-all hover:border-ring hover:shadow-xl"
                    onClick={() => setSelectedImage(image.id)}
                    onKeyDown={(event) => handleCardKeyDown(event, image.id)}
                    role="button"
                    tabIndex={0}
                    aria-label={`View details for ${image.title}`}
                  >
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <motion.img
                        src={image.url}
                        alt={image.title}
                        className="h-full w-full object-cover"
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.3 }}
                      />

                      <motion.div
                        initial={{ opacity: 0 }}
                        whileHover={{ opacity: 1 }}
                        transition={{ duration: 0.2 }}
                        className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm"
                        aria-hidden="true"
                      >
                        <ZoomIn className="mb-1.5 h-7 w-7 text-white/90" />
                        <h3 className="mb-1 text-center text-base font-semibold text-white">
                          {image.title}
                        </h3>
                        <Badge variant="secondary">{image.category}</Badge>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      <AnimatePresence>
        {selectedImage !== null && selectedImageData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 p-6"
            onClick={() => setSelectedImage(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="uitripled-gallery-dialog-title"
            aria-describedby="uitripled-gallery-dialog-description"
          >
            <Button
              size="icon"
              variant="ghost"
              className="absolute top-4 right-4 cursor-pointer text-white/85 hover:bg-white/15 hover:text-white"
              onClick={() => setSelectedImage(null)}
              aria-label="Close gallery dialog"
            >
              <X className="h-5 w-5" />
            </Button>

            <Button
              size="icon"
              variant="ghost"
              className="absolute top-1/2 left-4 -translate-y-1/2 cursor-pointer text-white/85 hover:bg-white/15 hover:text-white"
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
              aria-label="View previous image"
            >
              <ChevronLeft className="h-7 w-7" />
            </Button>

            <Button
              size="icon"
              variant="ghost"
              className="absolute top-1/2 right-4 -translate-y-1/2 cursor-pointer text-white/85 hover:bg-white/15 hover:text-white"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              aria-label="View next image"
            >
              <ChevronRight className="h-7 w-7" />
            </Button>

            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-full max-w-3xl flex-col items-center"
            >
              <motion.img
                key={selectedImage}
                src={selectedImageData.url}
                alt={selectedImageData.title}
                className="max-h-[410px] w-auto rounded-lg object-contain shadow-2xl"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
              />

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 }}
                className="mt-3 text-center text-white"
                id="uitripled-gallery-dialog-description"
              >
                <h3
                  className="mb-1.5 text-lg font-semibold"
                  id="uitripled-gallery-dialog-title"
                >
                  {selectedImageData.title}
                </h3>
                <Badge variant="secondary">{selectedImageData.category}</Badge>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function UITripledGalleryGridDemo() {
  return <GalleryGridBlock />;
}
