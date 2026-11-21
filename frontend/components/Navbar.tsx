"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-white/95 backdrop-blur-md border-b border-purple-200/50 shadow-md shadow-purple-100/40 py-2.5"
          : "bg-gradient-to-r from-rose-50/80 via-white/80 to-purple-50/80 backdrop-blur-sm border-b border-purple-200/30 py-3.5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 flex items-center justify-between">
        {/* Logo Section */}
        <Link href="/" className="group flex items-center gap-2">
          <Image
            src="/sahityamlogo.png"
            alt="SAHITYAM Logo"
            width={160}
            height={60}
            className="object-contain transition-transform duration-300 group-hover:scale-105 h-12 sm:h-14 w-auto"
            priority
            unoptimized
          />
        </Link>

        {/* Right Info & CTA */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100/70 border border-purple-200 text-purple-800 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>
            <span>SAHITYAM 2027 Coming Soon</span>
          </div>

          <a
            href="#highlights"
            className="px-4 sm:px-5 py-2 rounded-full bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 text-white text-xs sm:text-sm font-bold shadow-md shadow-purple-500/30 hover:shadow-lg hover:shadow-purple-600/40 hover:scale-105 transition-all duration-300 flex items-center gap-1.5"
          >
            <span>Highlights</span>
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 14l-7 7m0 0l-7-7m7 7V3"
              />
            </svg>
          </a>
        </div>
      </div>
    </nav>
  );
}
