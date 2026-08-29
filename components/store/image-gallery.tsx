"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Droplet, Maximize2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { toProxiedImageSrc } from "@/lib/image";

interface ImageGalleryProps {
  images: { url: string; alt?: string | null }[];
  thumbnail?: string | null;
  selectedImageUrl?: string | null;
  glowClassName?: string;
  tintClassName?: string;
  iconClassName?: string;
  className?: string;
}

export function ImageGallery({
  images,
  thumbnail,
  selectedImageUrl,
  glowClassName,
  tintClassName,
  iconClassName,
  className,
}: ImageGalleryProps) {
  const allImages = useMemo(() => {
    const media: { url: string; alt?: string | null }[] = [];

    if (thumbnail) media.push({ url: thumbnail, alt: "Product" });
    for (const image of images) {
      if (!image.url || media.some((existing) => existing.url === image.url)) continue;
      media.push(image);
    }

    return media;
  }, [images, thumbnail]);

  const [activeUrl, setActiveUrl] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const selectedIndex = selectedImageUrl
    ? allImages.findIndex((img) => img.url === selectedImageUrl)
    : -1;
  const storedIndex = activeUrl ? allImages.findIndex((img) => img.url === activeUrl) : -1;
  const firstGalleryIndex = thumbnail && allImages.length > 1 ? 1 : 0;
  const activeIndex =
    storedIndex !== -1 ? storedIndex : selectedIndex !== -1 ? selectedIndex : firstGalleryIndex;

  useEffect(() => {
    if (!lightboxOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxOpen(false);
      if (event.key === "ArrowLeft") {
        const previousIndex = (activeIndex - 1 + allImages.length) % allImages.length;
        setActiveUrl(allImages[previousIndex]?.url ?? null);
      }
      if (event.key === "ArrowRight") {
        const nextIndex = (activeIndex + 1) % allImages.length;
        setActiveUrl(allImages[nextIndex]?.url ?? null);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [activeIndex, allImages, lightboxOpen]);

  if (allImages.length === 0) {
    return (
      <div
        className={cn(
          "relative aspect-square rounded-[32px] border border-graphite/[0.06] flex items-center justify-center overflow-hidden",
          tintClassName ?? "bg-white",
          className,
        )}
      >
        {glowClassName && (
          <div
            className={cn("orb w-72 h-72 -top-10 -right-10", glowClassName)}
          />
        )}
        <Droplet
          className={cn(
            "relative h-20 w-20",
            iconClassName ?? "text-graphite/15",
          )}
          strokeWidth={1.25}
          fill="currentColor"
          fillOpacity={0.12}
        />
      </div>
    );
  }

  const activeImage = allImages[activeIndex];
  const activeImageSrc = toProxiedImageSrc(activeImage.url) ?? activeImage.url;

  const showPreviousImage = () => {
    const previousIndex = (activeIndex - 1 + allImages.length) % allImages.length;
    setActiveUrl(allImages[previousIndex]?.url ?? null);
  };

  const showNextImage = () => {
    const nextIndex = (activeIndex + 1) % allImages.length;
    setActiveUrl(allImages[nextIndex]?.url ?? null);
  };

  return (
    <div className={cn("relative space-y-3", className)}>
      {glowClassName && (
        <div className={cn("orb w-72 h-72 -top-10 -right-10", glowClassName)} />
      )}

      {/* Main image */}
      <button
        type="button"
        onClick={() => setLightboxOpen(true)}
        className="group relative aspect-square w-full overflow-hidden bg-white border border-graphite/[0.06] flex items-center justify-center"
        aria-label="Open product image gallery"
      >
        <img
          src={activeImageSrc}
          alt={activeImage.alt ?? "Product"}
          className="h-full w-full object-cover object-center drop-shadow-[0_30px_60px_rgba(0,142,154,0.18)]"
          loading="eager"
          decoding="sync"
        />
        <span className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center bg-white/85 text-graphite opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
          <Maximize2 className="h-4 w-4" />
        </span>
      </button>

      {/* Thumbnail strip */}
      {allImages.length > 1 && (
        <div className="relative flex gap-2 overflow-x-auto pb-1">
          {allImages.map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveUrl(img.url)}
              className={cn(
                "flex-shrink-0 h-16 w-16 rounded-xl overflow-hidden border-2 bg-white p-2 transition-all",
                i === activeIndex
                  ? "border-deep-teal ring-1 ring-deep-teal/20"
                  : "border-graphite/[0.06] opacity-60 hover:opacity-100",
              )}
            >
              <img
                src={toProxiedImageSrc(img.url) ?? img.url}
                alt={img.alt ? `${img.alt} – view ${i + 1}` : `Product image ${i + 1}`}
                className="w-full h-full object-contain"
                loading="eager"
                decoding="async"
              />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[100] bg-graphite/90 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Product image gallery"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute right-3 top-3 sm:right-4 sm:top-4 z-10 inline-flex h-12 w-12 items-center justify-center bg-white text-graphite shadow-sm transition-colors hover:bg-crystal-aqua rounded-lg"
            aria-label="Close gallery"
          >
            <X className="h-5 w-5" />
          </button>

          {allImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={showPreviousImage}
                className="absolute left-3 sm:left-4 top-1/2 z-10 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center bg-white text-graphite shadow-sm transition-colors hover:bg-crystal-aqua rounded-lg"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={showNextImage}
                className="absolute right-3 sm:right-4 top-1/2 z-10 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center bg-white text-graphite shadow-sm transition-colors hover:bg-crystal-aqua rounded-lg"
                aria-label="Next image"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div className="flex h-full w-full items-center justify-center p-4 sm:p-6 md:p-12">
            <img
              src={activeImageSrc}
              alt={activeImage.alt ?? "Product"}
              className="max-h-full max-w-full object-contain"
              loading="eager"
              decoding="sync"
            />
          </div>

          {/* Image counter for mobile */}
          {allImages.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
              {allImages.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveUrl(allImages[i]?.url ?? null)}
                  className={cn(
                    "h-1.5 rounded-full transition-all",
                    i === activeIndex ? "w-5 bg-white" : "w-1.5 bg-white/40"
                  )}
                  aria-label={`Go to image ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
