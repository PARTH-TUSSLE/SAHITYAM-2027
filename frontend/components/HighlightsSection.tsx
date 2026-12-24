"use client";

import React, { useState, useEffect, useLayoutEffect, useMemo, useCallback } from "react";

// Runs before paint on the client to avoid a size flash, and quietly on the server
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;
import Image from "next/image";
import CurvedCarousel, { CurvedCarouselItem } from "@/components/CurvedCarousel";
import { HIGHLIGHTS_DATA, HighlightItem } from "@/lib/highlightsData";

type GalleryYear = "2026" | "2025";

export default function HighlightsSection() {
  const [activeYear, setActiveYear] = useState<GalleryYear>("2026");
  const [selectedItem, setSelectedItem] = useState<HighlightItem | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  // Smaller cards and tighter rows on mobile viewports
  useIsomorphicLayoutEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const filteredItems = useMemo(() => {
    return HIGHLIGHTS_DATA.filter((item) => item.year === activeYear);
  }, [activeYear]);

  const carouselItems: CurvedCarouselItem[] = useMemo(() => {
    return filteredItems.map((item) => ({
      id: item.id,
      image:
        item.type === "video"
          ? item.poster || "/highlights/2026/video_thumbnail.jpg"
          : item.src,
      title: item.title,
      alt: `${item.title} - SAHITYAM ${item.year}`,
      isVideo: item.type === "video",
    }));
  }, [filteredItems]);

  const carouselRows = useMemo(() => {
    const len = carouselItems.length;
    if (len === 0) return [];
    const shift = (offset: number) => [
      ...carouselItems.slice(offset),
      ...carouselItems.slice(0, offset),
    ];
    return [
      { id: "row-1", items: carouselItems, direction: "Left" as const, speed: 34 },
      { id: "row-2", items: shift(Math.floor(len / 3)), direction: "Right" as const, speed: 30 },
      { id: "row-3", items: shift(Math.floor((2 * len) / 3)), direction: "Left" as const, speed: 26 },
    ];
  }, [carouselItems]);

  const handleItemClick = useCallback(
    (item: CurvedCarouselItem) => {
      const target = filteredItems.find((entry) => entry.id === item.id);
      if (target) setSelectedItem(target);
    },
    [filteredItems]
  );

  // Lightbox navigation
  const currentIndex = useMemo(() => {
    if (!selectedItem) return -1;
    return filteredItems.findIndex((item) => item.id === selectedItem.id);
  }, [selectedItem, filteredItems]);

  const handleNext = useCallback(() => {
    if (currentIndex === -1 || filteredItems.length === 0) return;
    setSelectedItem(filteredItems[(currentIndex + 1) % filteredItems.length]);
  }, [currentIndex, filteredItems]);

  const handlePrev = useCallback(() => {
    if (currentIndex === -1 || filteredItems.length === 0) return;
    setSelectedItem(
      filteredItems[
        (currentIndex - 1 + filteredItems.length) % filteredItems.length
      ]
    );
  }, [currentIndex, filteredItems]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (!selectedItem) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedItem(null);
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };

    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [selectedItem, handleNext, handlePrev]);

  return (
    <section id="highlights" className="relative py-12 sm:py-16 z-20 w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
        {/* Section Header */}
        <div className="text-center mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-aubergine/10 border border-aubergine/20 text-aubergine text-xs sm:text-sm font-bold tracking-wider uppercase mb-3">
            <span>Festival Gallery</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-aubergine mb-4 leading-tight">
            Relive SAHITYAM Highlights
          </h1>

          <div className="h-1.5 sm:h-2 w-24 sm:w-32 bg-mint rounded-full mx-auto mb-5 shadow-sm"></div>

          <p className="text-base sm:text-lg md:text-xl text-aubergine-muted max-w-2xl mx-auto font-medium leading-relaxed px-2">
            Drag to explore celebrated moments, vibrant stage performances, and
            creative energy. Click any card to view full screen.
          </p>
        </div>

        {/* 2 Year Filters Only (no stats, no numbers) */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-6 sm:mb-8">
          {(["2026", "2025"] as GalleryYear[]).map((year) => {
            const isActive = activeYear === year;
            return (
              <button
                key={year}
                type="button"
                onClick={() => {
                  setActiveYear(year);
                  setSelectedItem(null);
                }}
                className={`px-6 sm:px-8 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-black transition-all duration-300 cursor-pointer ${
                  isActive
                    ? "bg-mint hover:bg-mint-hover text-aubergine shadow-lg shadow-mint/25 scale-105"
                    : "bg-white text-aubergine-muted hover:text-aubergine border border-aubergine/20 hover:border-aubergine/40 shadow-sm"
                }`}
              >
                SAHITYAM {year}
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-Width 3-Row Alternating Curved Carousel */}
      <div className="w-full space-y-0 sm:space-y-4">
        {carouselRows.map((row) => (
          <CurvedCarousel
            key={`${activeYear}-${row.id}`}
            items={row.items}
            curve={isMobile ? 0.17 : 0.42}
            autoplay={true}
            speed={row.speed}
            direction={row.direction}
            showCaptions={true}
            showNumbers={false}
            cardWidth={isMobile ? 210 : 290}
            cardHeight={isMobile ? 280 : 390}
            gap={isMobile ? 14 : 34}
            radius={isMobile ? 14 : 18}
            height={isMobile ? 300 : 530}
            onItemClick={handleItemClick}
          />
        ))}
      </div>

      <p className="text-center text-xs sm:text-sm font-medium text-aubergine-muted mt-2 px-4">
        Drag left or right • Tap any photo to expand • Space to pause
      </p>

      {/* Lightbox Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-[999] bg-black/95 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          onClick={() => setSelectedItem(null)}
        >
          {/* Top-Right Floating Close Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedItem(null);
            }}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 z-50 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center text-2xl font-black transition-all duration-200 hover:scale-110 border border-white/30 backdrop-blur-md shadow-2xl"
            aria-label="Close Lightbox"
          >
            ✕
          </button>

          {/* Previous Arrow */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            className="absolute left-3 sm:left-6 z-50 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all duration-200 hover:scale-110"
            aria-label="Previous media"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          {/* Next Arrow */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            className="absolute right-3 sm:right-6 z-50 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all duration-200 hover:scale-110"
            aria-label="Next media"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>

          {/* Content Wrapper */}
          <div
            className="relative max-w-5xl w-full max-h-[90vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Media Display */}
            <div className="relative w-full h-[60vh] sm:h-[72vh] rounded-2xl overflow-hidden bg-black flex items-center justify-center">
              {selectedItem.type === "video" ? (
                <video
                  src={selectedItem.src}
                  poster={
                    selectedItem.poster || "/highlights/2026/video_thumbnail.jpg"
                  }
                  controls
                  autoPlay
                  playsInline
                  className="max-h-full max-w-full rounded-xl"
                />
              ) : (
                <Image
                  src={selectedItem.src}
                  alt={selectedItem.title}
                  fill
                  className="object-contain"
                  priority
                />
              )}
            </div>

            {/* Bottom Details Bar */}
            <div className="w-full mt-3 sm:mt-4 p-3 sm:p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 text-white flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-center sm:text-left">
                <div className="flex items-center gap-2 justify-center sm:justify-start mb-1">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                      selectedItem.year === "2026"
                        ? "bg-mint text-aubergine"
                        : "bg-buttercream text-aubergine"
                    }`}
                  >
                    SAHITYAM {selectedItem.year}
                  </span>
                </div>
                <h4 className="text-base sm:text-lg font-bold">
                  {selectedItem.title}
                </h4>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedItem(null);
                }}
                className="px-5 py-2.5 bg-white/20 hover:bg-white/30 text-white rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 hover:scale-105 flex items-center gap-2 border border-white/30 shadow-md"
              >
                <span>Close</span>
                <span className="text-base font-black leading-none">✕</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
