// SAHITYAM 2027 - Single Page Coming Soon & 2026 Highlights
import { Metadata } from "next";
import Image from "next/image";
import BackgroundElements from "../components/ui/BackgroundElements";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HighlightsSection from "@/components/HighlightsSection";
import PremiumBackground from "@/components/PremiumBackground";
import LiteraryBackground from "@/components/LiteraryBackground";

export const metadata: Metadata = {
  title: "SAHITYAM 2027 - Coming Soon | Kala aur Sahit ka Sangam",
  description:
    "SAHITYAM 2027 is coming soon. Relive the highlights, memories, performances, and celebrations from SAHITYAM 2026 organized by Sahitya Society, CGC University Mohali.",
  keywords: [
    "SAHITYAM",
    "2027",
    "SAHITYAM 2027",
    "SAHITYAM 2026 Highlights",
    "art",
    "literature",
    "cultural fest",
    "Sahitya Society",
    "CGC University Mohali",
  ],
  openGraph: {
    title: "SAHITYAM 2027 - Coming Soon",
    description:
      "Where Art and Literature converge. SAHITYAM 2027 coming soon. Explore highlights from 2026.",
    type: "website",
  },
};

export default function HomePage() {
  return (
    <>
      {/* Literary floating symbols & atmospheric backgrounds */}
      <LiteraryBackground />
      <PremiumBackground />
      <BackgroundElements />

      {/* Modern, clean Navbar */}
      <Navbar />

      <main className="w-full relative min-h-screen text-gray-800">
        {/* ================= HERO SECTION (2027 COMING SOON) ================= */}
        <section className="relative z-20 min-h-[90vh] flex flex-col items-center justify-center px-4 sm:px-6 md:px-12 lg:px-20 pt-28 pb-16">
          <div className="max-w-4xl w-full space-y-6 sm:space-y-8 text-center animate-fade-in">
            {/* Top Organizing Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-purple-200/80 shadow-sm text-purple-900 text-xs sm:text-sm font-semibold mx-auto">
              <span className="w-2 h-2 rounded-full bg-pink-500 animate-pulse"></span>
              <span>Sahitya Society • CGC University Mohali</span>
            </div>

            {/* Main SAHITYAM 2027 Heading */}
            <div className="space-y-2">
              <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent leading-none tracking-tight">
                SAHITYAM 2027
              </h1>
              <div className="h-1.5 sm:h-2 w-28 sm:w-36 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-full mx-auto shadow-md shadow-purple-300"></div>
            </div>

            {/* Tagline */}
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-800 tracking-tight">
              कला aur साहित्य ka Sangam
            </h2>

            {/* Coming Soon Glowing Banner */}
            <div className="inline-flex items-center gap-3 px-6 py-2.5 rounded-full bg-gradient-to-r from-pink-500/10 via-purple-500/15 to-indigo-500/10 border-2 border-purple-300 shadow-lg shadow-purple-200/50 backdrop-blur-sm">
              <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 animate-ping"></span>
              <span className="text-base sm:text-lg md:text-xl font-black bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent uppercase tracking-wider">
                Coming Soon
              </span>
            </div>

            {/* Narrative Description */}
            <p className="text-base sm:text-lg md:text-xl text-gray-700 leading-relaxed font-medium max-w-2xl mx-auto px-2">
              The grand celebration of SAHITYAM 2026 has concluded with memories that will linger forever. We are preparing an even more inspiring confluence of art, poetry, theatre, and literature for <strong className="text-purple-900">SAHITYAM 2027</strong>.
            </p>

            {/* Action CTA Buttons */}
            <div className="flex flex-wrap gap-4 justify-center pt-2">
              <a
                href="#highlights"
                className="group px-7 sm:px-9 py-3.5 sm:py-4 bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 text-white text-sm sm:text-base font-bold rounded-full shadow-lg shadow-purple-500/40 hover:shadow-xl hover:shadow-purple-600/50 hover:scale-105 transition-all duration-300 flex items-center gap-2"
              >
                <span>Explore 2026 & 2025 Highlights</span>
                <svg
                  className="w-4 h-4 sm:w-5 sm:h-5 transform group-hover:translate-y-1 transition-transform duration-300"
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

              <a
                href="#about"
                className="group px-6 sm:px-8 py-3.5 sm:py-4 bg-white/95 text-gray-800 hover:text-purple-700 text-sm sm:text-base font-bold rounded-full shadow-md hover:shadow-lg border-2 border-purple-200 hover:border-purple-300 hover:scale-105 transition-all duration-300 flex items-center gap-2"
              >
                <span>About the Club</span>
                <svg
                  className="w-4 h-4 text-purple-600 transform group-hover:translate-y-0.5 transition-transform duration-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </a>
            </div>
          </div>
        </section>

        {/* ================= 2026 HIGHLIGHTS SECTION ================= */}
        <HighlightsSection />

        {/* ================= ABOUT SAHITYA SOCIETY SECTION ================= */}
        <section id="about" className="relative z-20 py-16 sm:py-20 px-4 sm:px-6 md:px-12 lg:px-20">
          <div className="max-w-5xl mx-auto">
            <div className="relative group">
              {/* Outer decorative glow */}
              <div className="absolute -inset-2 bg-gradient-to-r from-pink-400 via-purple-500 to-indigo-500 rounded-3xl blur-xl opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>

              <div className="relative bg-white/95 backdrop-blur-xl rounded-3xl shadow-xl p-6 sm:p-10 md:p-12 border border-purple-100 ring-1 ring-purple-200/50">
                <div className="flex flex-col items-center text-center space-y-4 sm:space-y-6">
                  {/* Society Logo */}
                  <div className="w-48 h-28 sm:w-56 sm:h-32 relative rounded-2xl overflow-hidden shadow-md group-hover:shadow-lg transition-all duration-300 bg-white ring-2 ring-purple-100">
                    <Image
                      src="/sahitya-society.jpg"
                      alt="Sahitya Society Logo"
                      fill
                      className="object-contain p-3"
                      priority
                    />
                  </div>

                  {/* Society Name */}
                  <div>
                    <h3 className="text-2xl sm:text-3xl md:text-4xl font-black bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                      Sahitya Society
                    </h3>
                    <p className="text-xs sm:text-sm font-semibold text-purple-800 mt-1">
                      The Literary & Creative Society • CGC University, Mohali
                    </p>
                    <div className="h-1 w-20 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-full mx-auto mt-2"></div>
                  </div>

                  {/* Description */}
                  <p className="text-sm sm:text-base md:text-lg leading-relaxed max-w-3xl text-gray-700 font-medium px-2">
                    Sahitya Society is dedicated to fostering intellectual excellence, creative expression, and confident communication among students. The society actively promotes debate, creative writing, poetry, public speaking, theatre, and quizzes, offering a refined platform for young minds to explore ideas and sharpen perspectives.
                  </p>

                  {/* Quick Highlights */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 w-full max-w-2xl pt-2">
                    <div className="bg-purple-50/70 rounded-xl p-3 sm:p-4 border border-purple-100 text-center">
                      <div className="text-2xl font-black text-purple-700">5+</div>
                      <div className="text-xs text-gray-600 font-semibold">Years of Excellence</div>
                    </div>
                    <div className="bg-pink-50/70 rounded-xl p-3 sm:p-4 border border-pink-100 text-center">
                      <div className="text-2xl font-black text-pink-700">100+</div>
                      <div className="text-xs text-gray-600 font-semibold">Events Organized</div>
                    </div>
                    <div className="bg-indigo-50/70 rounded-xl p-3 sm:p-4 border border-indigo-100 text-center">
                      <div className="text-2xl font-black text-indigo-700">3000+</div>
                      <div className="text-xs text-gray-600 font-semibold">Participants Reached</div>
                    </div>
                  </div>

                  {/* Society Contact */}
                  <div className="pt-2 text-xs text-gray-500">
                    <span>For queries and society associations: </span>
                    <a
                      href="mailto:sahitya.society@cgcuniversity.in"
                      className="text-purple-700 font-semibold hover:underline"
                    >
                      sahitya.society@cgcuniversity.in
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <Footer />
    </>
  );
}
