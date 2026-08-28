"use client";

import { useRef, useState, useCallback } from "react";
import Link from "next/link";
import { Gem } from "lucide-react";
import { cn } from "@/lib/utils";
import { getColorSwatches, getDressMeta } from "@/lib/dress-meta";
import { toProxiedImageSrc } from "@/lib/image";
import { getProductMedia } from "@/lib/product-media";
import type { StoreProduct } from "@/lib/types/store";

interface ProductCardProps {
  product: StoreProduct;
  className?: string;
}

function formatPrice(price: number, currency: string): string {
  try {
    return new Intl.NumberFormat("ar", { style: "currency", currency, maximumFractionDigits: 0 }).format(price);
  } catch {
    return `${price} ${currency}`;
  }
}

export function ProductCard({ product, className }: ProductCardProps) {
  const meta = getDressMeta(product);
  const swatches = getColorSwatches(product);
  const media = getProductMedia(product);
  const imageSources = media.map((item) => toProxiedImageSrc(item.url) ?? item.url);
  const hasDiscount = product.compare_at_price != null && product.compare_at_price > product.price;
  const discountPct = hasDiscount
    ? Math.round((1 - product.price / product.compare_at_price!) * 100)
    : null;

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
      className={cn("group relative flex flex-col", className)}
    >
      <div
        className={cn(
          "relative aspect-[4/5] overflow-hidden bg-graphite/[0.03]",
          imageSources.length === 0 && meta.tint,
        )}
      >
        {hasDiscount && (
          <span className="absolute top-3 start-3 z-10 rounded-full bg-graphite px-2.5 py-1 text-[10px] font-semibold text-mineral-white">
            خصم {discountPct}٪
          </span>
        )}

        {imageSources.length > 0 ? (
          <>
            {/* Strip: no CSS transition — RAF lerp handles smoothness */}
            <div
              className="flex h-full w-full"
              style={{ transform: `translateX(${position * 100}%)` }}
            >
              {imageSources.map((src, index) => (
                <img
                  key={`${src}-${index}`}
                  src={src}
                  alt={index === 0 ? product.name : `${product.name} – زاوية أخرى`}
                  className="h-full w-full shrink-0 object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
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
          <div className="flex h-full items-center justify-center">
            <Gem
              className={cn("h-14 w-14", meta.accent)}
              strokeWidth={1.25}
              fill="currentColor"
              fillOpacity={0.12}
            />
          </div>
        )}
      </div>

      <div className="pt-4">
        <p className="text-[11px] font-medium uppercase tracking-wide text-graphite/45">
          LEVELSEVIN
        </p>
        <h3 className="font-display font-semibold text-graphite text-[15px] sm:text-lg leading-snug mt-1">
          {product.name}
        </h3>
        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-graphite text-sm font-semibold">
            {formatPrice(product.price, product.currency)}
          </span>
          {hasDiscount && (
            <span className="text-graphite/35 text-xs line-through">
              {formatPrice(product.compare_at_price!, product.currency)}
            </span>
          )}
        </div>

        {swatches.length > 0 && (
          <div className="flex items-center gap-1.5 mt-2.5">
            {swatches.map((s) => (
              <span
                key={s.key}
                title={s.label}
                className="h-3.5 w-3.5 rounded-full border border-graphite/15"
                style={{ backgroundColor: s.swatch }}
              />
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
