"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackgroundElements from "@/components/ui/BackgroundElements";
import HighlightsSection from "@/components/HighlightsSection";

export default function GalleryPage() {
  return (
    <>
      <Navbar />
      <BackgroundElements />
      <main className="min-h-screen w-full relative overflow-hidden pt-20 sm:pt-24">
        <HighlightsSection />
      </main>
      <Footer />
    </>
  );
}
