"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { toProxiedImageSrc } from "@/lib/image";
import {
  getCollectionMarqueePhotos,
  COLLECTION_PHOTOS,
} from "@/lib/collection-gallery";

const MARQUEE_PHOTOS = getCollectionMarqueePhotos();

export function CollectionMarquee() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (COLLECTION_PHOTOS.length === 0) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
        defaults: { ease: "power3.out" },
      });

      tl.from(".ugc-line", { y: "105%", duration: 0.9, stagger: 0.13 })
        .from(".ugc-body", { opacity: 0, y: 20, duration: 0.65 }, "-=0.5")
        .from(".ugc-track", { opacity: 0, y: 30, duration: 0.7 }, "-=0.4");
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  if (COLLECTION_PHOTOS.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      className="relative overflow-x-clip py-20 md:py-28 bg-mineral-white"
    >
      <div className="grain-overlay" />

      <div className="relative site-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h2 className="font-display font-bold text-graphite text-3xl sm:text-4xl md:text-6xl tracking-[-0.02em] leading-[1.3]">
              <span className="block overflow-hidden pb-1">
                <span className="ugc-line block">A closer look</span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span className="ugc-line block text-graphite">at the collection.</span>
              </span>
            </h2>
          </div>
          <p className="ugc-body text-graphite/55 text-sm md:text-base leading-relaxed max-w-sm">
            A quick tour through the shelves — every piece with its own look and detail.
          </p>
        </div>
      </div>

      <div
        dir="ltr"
        className="ugc-track relative"
        style={{
          maskImage:
            "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
        }}
      >
        <div className="marquee-track gap-4 sm:gap-5 pr-4 sm:pr-5 [animation-duration:54s] hover:[animation-play-state:paused] motion-reduce:animate-none">
          {MARQUEE_PHOTOS.map((photo, index) => (
            <figure
              key={photo.key}
              aria-hidden={index >= COLLECTION_PHOTOS.length}
              className="relative shrink-0 w-[210px] sm:w-[260px] md:w-[310px] aspect-[3/4] overflow-hidden rounded-[28px] bg-white border border-graphite/[0.07] shadow-[0_18px_50px_rgba(18,31,34,0.08)]"
            >
              <Image
                src={toProxiedImageSrc(photo.src) ?? photo.src}
                alt={index < COLLECTION_PHOTOS.length ? photo.alt : ""}
                fill
                unoptimized
                sizes="(min-width: 768px) 310px, (min-width: 640px) 260px, 210px"
                className="object-cover object-top"
              />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
