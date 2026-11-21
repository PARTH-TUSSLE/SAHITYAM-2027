"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Image from "next/image";
import {
  HIGHLIGHTS_DATA,
  HighlightItem,
} from "@/lib/highlightsData";

export default function HighlightsSection() {
  const [activeTab, setActiveTab] = useState<string>("all");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [visibleCount, setVisibleCount] = useState<number>(24);
  const [selectedItem, setSelectedItem] = useState<HighlightItem | null>(null);

  // Available categories based on activeTab
  const availableCategories = useMemo(() => {
    let pool = HIGHLIGHTS_DATA;
    if (activeTab === "2026") pool = pool.filter((i) => i.year === "2026");
    if (activeTab === "2025") pool = pool.filter((i) => i.year === "2025");
    if (activeTab === "video") pool = pool.filter((i) => i.type === "video");

    const cats = Array.from(new Set(pool.map((i) => i.category)));
    return ["all", ...cats];
  }, [activeTab]);

  // Filter items based on activeTab and activeCategory
  const filteredItems = useMemo(() => {
    return HIGHLIGHTS_DATA.filter((item) => {
      // Tab filter
      if (activeTab === "2026" && item.year !== "2026") return false;
      if (activeTab === "2025" && item.year !== "2025") return false;
      if (activeTab === "video" && item.type !== "video") return false;

      // Category filter
      if (activeCategory !== "all" && item.category !== activeCategory) {
        return false;
      }
      return true;
    });
  }, [activeTab, activeCategory]);

  const displayedItems = useMemo(() => {
    return filteredItems.slice(0, visibleCount);
  }, [filteredItems, visibleCount]);

  const hasMore = visibleCount < filteredItems.length;

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 24);
  };

  // Lightbox navigation
  const currentIndex = useMemo(() => {
    if (!selectedItem) return -1;
    return filteredItems.findIndex((item) => item.id === selectedItem.id);
  }, [selectedItem, filteredItems]);

  const handleNext = useCallback(() => {
    if (currentIndex === -1 || filteredItems.length === 0) return;
    const nextIdx = (currentIndex + 1) % filteredItems.length;
    setSelectedItem(filteredItems[nextIdx]);
  }, [currentIndex, filteredItems]);

  const handlePrev = useCallback(() => {
    if (currentIndex === -1 || filteredItems.length === 0) return;
    const prevIdx =
      (currentIndex - 1 + filteredItems.length) % filteredItems.length;
    setSelectedItem(filteredItems[prevIdx]);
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

  const count2026 = useMemo(
    () => HIGHLIGHTS_DATA.filter((i) => i.year === "2026").length,
    []
  );
  const count2025 = useMemo(
    () => HIGHLIGHTS_DATA.filter((i) => i.year === "2025").length,
    []
  );
  const countVideo = useMemo(
    () => HIGHLIGHTS_DATA.filter((i) => i.type === "video").length,
    []
  );

  return (
    <section id="highlights" className="relative py-16 sm:py-24 px-4 sm:px-6 md:px-12 lg:px-20 z-20">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-100 border border-purple-200 text-purple-800 text-xs sm:text-sm font-bold tracking-wider uppercase mb-3">
            <span>✨ Festival Archives & Retrospective</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-4 leading-tight">
            Relive SAHITYAM Highlights
          </h2>

          <div className="h-1.5 sm:h-2 w-24 sm:w-32 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-full mx-auto mb-5 shadow-lg shadow-purple-200"></div>

          <p className="text-base sm:text-lg md:text-xl text-gray-700 max-w-3xl mx-auto font-medium leading-relaxed px-2">
            Explore the celebrated moments, vibrant stage performances, and creative energy of both <strong>SAHITYAM 2026</strong> and <strong>SAHITYAM 2025</strong>. All media assets are stored directly on this site.
          </p>

          {/* Stat Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-3xl mx-auto mt-8">
            <div className="bg-white/90 backdrop-blur-sm rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-purple-100 shadow-md">
              <div className="text-xl sm:text-2xl md:text-3xl font-black bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                50
              </div>
              <div className="text-xs sm:text-sm text-gray-600 font-semibold mt-0.5">
                SAHITYAM 2026 Moments
              </div>
            </div>

            <div className="bg-white/90 backdrop-blur-sm rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-purple-100 shadow-md">
              <div className="text-xl sm:text-2xl md:text-3xl font-black bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                22
              </div>
              <div className="text-xs sm:text-sm text-gray-600 font-semibold mt-0.5">
                2025 Gallery Highlights
              </div>
            </div>

            <div className="bg-white/90 backdrop-blur-sm rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-purple-100 shadow-md">
              <div className="text-xl sm:text-2xl md:text-3xl font-black bg-gradient-to-r from-indigo-600 to-pink-600 bg-clip-text text-transparent">
                72
              </div>
              <div className="text-xs sm:text-sm text-gray-600 font-semibold mt-0.5">
                Total Local Media Assets
              </div>
            </div>

            <div className="bg-white/90 backdrop-blur-sm rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-purple-100 shadow-md">
              <div className="text-xl sm:text-2xl md:text-3xl font-black bg-gradient-to-r from-pink-500 to-amber-500 bg-clip-text text-transparent">
                2027
              </div>
              <div className="text-xs sm:text-sm text-gray-600 font-semibold mt-0.5">
                Next Edition Coming Soon
              </div>
            </div>
          </div>
        </div>

        {/* Year Filter Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-4">
          {[
            { id: "all", label: "All Highlights", count: HIGHLIGHTS_DATA.length },
            { id: "2026", label: "SAHITYAM 2026", count: count2026 },
            { id: "2025", label: "SAHITYAM 2025", count: count2025 },
            { id: "video", label: "Festival Video", count: countVideo },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setActiveCategory("all");
                setVisibleCount(24);
              }}
              className={`px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-black transition-all duration-300 flex items-center gap-2 ${
                activeTab === tab.id
                  ? "bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 text-white shadow-xl shadow-purple-500/30 scale-105"
                  : "bg-white text-gray-700 hover:text-purple-600 border border-purple-200/80 hover:border-purple-300 shadow-sm"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                  activeTab === tab.id
                    ? "bg-white/30 text-white"
                    : "bg-purple-100 text-purple-700"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Secondary Category Pills */}
        {availableCategories.length > 2 && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-8 sm:mb-10">
            {availableCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setActiveCategory(cat);
                  setVisibleCount(24);
                }}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all duration-200 ${
                  activeCategory === cat
                    ? "bg-purple-700 text-white shadow-sm"
                    : "bg-purple-50/80 text-purple-800 hover:bg-purple-100 border border-purple-100"
                }`}
              >
                {cat === "all" ? "All Categories" : cat}
              </button>
            ))}
          </div>
        )}

        {/* Photo & Video Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 md:gap-6">
          {displayedItems.map((item) => {
            const isVideo = item.type === "video";

            return (
              <div
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className="group relative bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 cursor-pointer hover:-translate-y-1.5 border border-purple-100/70"
              >
                {/* Media Container */}
                <div className="relative w-full aspect-[4/5] bg-gray-100 overflow-hidden">
                  {isVideo ? (
                    <div className="relative w-full h-full">
                      <Image
                        src={item.poster || "/highlights/2026/video_thumbnail.jpg"}
                        alt={item.title}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-108"
                        priority
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-14 h-14 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center shadow-2xl group-hover:scale-115 transition-transform duration-300 ring-4 ring-white/30">
                          <svg className="w-6 h-6 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <Image
                      src={item.src}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-108"
                    />
                  )}

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-300"></div>

                  {/* Video Badge */}
                  {isVideo && (
                    <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-pink-600/90 backdrop-blur-sm text-white text-[10px] font-bold flex items-center gap-1 shadow">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                      <span>Video</span>
                    </div>
                  )}

                  {/* Top Year & Category Badge */}
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                        item.year === "2026"
                          ? "bg-pink-600 text-white"
                          : "bg-indigo-600 text-white"
                      }`}
                    >
                      {item.year}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-black/40 backdrop-blur-md text-white text-[10px] font-semibold border border-white/20">
                      {item.category}
                    </span>
                  </div>

                  {/* Bottom Info Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4 text-white">
                    <h4 className="text-xs sm:text-sm font-bold leading-snug drop-shadow line-clamp-1 mb-1">
                      {item.title}
                    </h4>
                    <div className="flex items-center justify-between text-[10px] text-gray-300">
                      <span>SAHITYAM {item.year}</span>
                      <span className="text-pink-300 font-semibold group-hover:underline flex items-center gap-0.5">
                        Expand ↗
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Load More Button */}
        {hasMore && (
          <div className="text-center mt-10 sm:mt-12">
            <button
              onClick={handleLoadMore}
              className="px-8 py-3.5 bg-white hover:bg-purple-50 text-purple-700 font-bold rounded-full border-2 border-purple-300 hover:border-purple-400 shadow-md hover:shadow-lg transition-all duration-300 text-sm sm:text-base hover:scale-105"
            >
              Load More Highlights ({filteredItems.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-[999] bg-black/95 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          onClick={() => setSelectedItem(null)}
        >
          {/* Top-Right Floating Close Button */}
          <button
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
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            className="absolute left-3 sm:left-6 z-50 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all duration-200 hover:scale-110"
            aria-label="Previous media"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Next Arrow */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            className="absolute right-3 sm:right-6 z-50 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all duration-200 hover:scale-110"
            aria-label="Next media"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Content Wrapper */}
          <div
            className="relative max-w-5xl w-full max-h-[90vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Media Display */}
            <div className="relative w-full h-[60vh] sm:h-[72vh] rounded-2xl overflow-hidden bg-black flex items-center justify-center">
              {/* Corner Close Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedItem(null);
                }}
                className="absolute top-3 right-3 z-30 w-10 h-10 rounded-full bg-black/70 hover:bg-black/90 text-white flex items-center justify-center text-lg font-bold border border-white/30 backdrop-blur-sm transition-all duration-200 hover:scale-110 shadow-lg"
                aria-label="Close"
              >
                ✕
              </button>

              {selectedItem.type === "video" ? (
                <video
                  src={selectedItem.src}
                  poster={selectedItem.poster || "/highlights/2026/video_thumbnail.jpg"}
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
                        ? "bg-pink-500 text-white"
                        : "bg-indigo-500 text-white"
                    }`}
                  >
                    SAHITYAM {selectedItem.year}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-semibold">
                    {selectedItem.category}
                  </span>
                  <span className="text-[10px] text-gray-300">
                    {currentIndex + 1} of {filteredItems.length}
                  </span>
                </div>
                <h4 className="text-base sm:text-lg font-bold">
                  {selectedItem.title}
                </h4>
              </div>

              <div className="flex items-center gap-2">
                <button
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
        </div>
      )}
    </section>
  );
}
