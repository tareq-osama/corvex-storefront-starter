"use client";

import { useRef, useState, useCallback } from "react";
import Link from "next/link";
import { ArrowUpRight, Droplet } from "lucide-react";
import { cn } from "@/lib/utils";
import { getFlavorMeta } from "@/lib/flavor-meta";
import { toProxiedImageSrc } from "@/lib/image";
import { getProductMedia } from "@/lib/product-media";
import type { StoreProduct } from "@/lib/types/store";

interface ProductCardProps {
  product: StoreProduct;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const meta = getFlavorMeta(product.handle);
  const media = getProductMedia(product);
  const imageSources = media.map((item) => toProxiedImageSrc(item.url) ?? item.url);

  const [isHovering, setIsHovering] = useState(false);
  // float position in image-index space: 0 = first image, 1 = second, etc.
  const [position, setPosition] = useState(0);

  const cardRef = useRef<HTMLAnchorElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const animate = useCallback(() => {
    const diff = targetRef.current - currentRef.current;
    if (Math.abs(diff) > 0.0008) {
      currentRef.current += diff * 0.07;
      setPosition(currentRef.current);
      rafRef.current = requestAnimationFrame(animate);
    } else {
      currentRef.current = targetRef.current;
      setPosition(targetRef.current);
      rafRef.current = null;
    }
  }, []);

  const handleMouseEnter = useCallback(() => {
    setIsHovering(true);
    if (cardRef.current) {
      rectRef.current = cardRef.current.getBoundingClientRect();
    }
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!rectRef.current || imageSources.length <= 1) return;
      const ratio = (e.clientX - rectRef.current.left) / rectRef.current.width;
      const zone = Math.floor(ratio * imageSources.length);
      targetRef.current = Math.min(Math.max(zone, 0), imageSources.length - 1);
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(animate);
      }
    },
    [imageSources.length, animate],
  );

  const resetHover = useCallback(() => {
    setIsHovering(false);
    targetRef.current = 0;
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(animate);
    }
  }, [animate]);

  const activeImageIndex = Math.min(
    Math.round(position),
    imageSources.length - 1,
  );

  return (
    <Link
      ref={cardRef}
      href={`/products/${product.handle}`}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetHover}
      onFocus={() => setIsHovering(true)}
      onBlur={resetHover}
      className={cn(
        "group relative aspect-[4/5] flex flex-col overflow-hidden transition-all duration-500",
        className,
      )}
    >
      <div className="relative flex items-center justify-between">
        <span
          className={cn(
            "text-[11px] font-semibold uppercase tracking-wider",
            meta.accent,
          )}
        >
          {meta.benefit}
        </span>
        <div className="w-9 h-9 bg-graphite/[0.03] flex items-center justify-center translate-x-1 -translate-y-1 opacity-0 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <ArrowUpRight className="h-4 w-4 text-graphite" />
        </div>
      </div>

      <div
        className={cn(
          "relative flex-1 my-4 flex items-center justify-center overflow-hidden",
          imageSources.length === 0 && meta.tint,
        )}
      >
        {imageSources.length > 0 ? (
          <>
            {/* Strip: no CSS transition — RAF lerp handles smoothness */}
            <div
              className="flex h-full w-full"
              style={{ transform: `translateX(-${position * 100}%)` }}
            >
              {imageSources.map((src, index) => (
                <img
                  key={`${src}-${index}`}
                  src={src}
                  alt={index === 0 ? product.name : `${product.name} – alternate view`}
                  className="h-full w-full shrink-0 object-cover object-center"
                  loading={index === 0 ? "eager" : "lazy"}
                  decoding="async"
                />
              ))}
            </div>

            {/* Scrub position dots */}
            {imageSources.length > 1 && isHovering && (
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                {imageSources.map((_, i) => (
                  <div
                    key={i}
                    className={cn(
                      "h-1 rounded-full transition-all duration-150",
                      i === activeImageIndex
                        ? "w-4 bg-white"
                        : "w-1 bg-white/40",
                    )}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <Droplet
            className={cn(
              "h-14 w-14 transition-transform duration-500 group-hover:scale-110",
              meta.accent,
            )}
            strokeWidth={1.25}
            fill="currentColor"
            fillOpacity={0.12}
          />
        )}
      </div>

      <div className="relative">
        <h3 className="font-display font-semibold text-graphite text-[15px] sm:text-xl tracking-tight leading-tight">
          {product.name}
        </h3>
        <div className="flex items-center justify-between mt-1.5 gap-2">
          <p className="text-graphite/45 text-[11px] sm:text-[13px] truncate min-w-0">{product.subtitle}</p>
          <span className="text-graphite/70 text-sm font-semibold shrink-0">
            ${product.price.toFixed(2)}
          </span>
        </div>
      </div>
    </Link>
  );
}
