// SAHITYAM 2027 - Homepage
import { Metadata } from "next";
import Image from "next/image";
import BackgroundElements from "../components/ui/BackgroundElements";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PanelistsGrid from "@/components/PanelistsGrid";
import PartnerScroll from "@/components/PartnerScroll";
import PremiumBackground from "@/components/PremiumBackground";
import LiteraryBackground from "@/components/LiteraryBackground";
import LiteraryExperienceSection from "@/components/literary3d/LiteraryExperienceSection";

export const metadata: Metadata = {
  title: "SAHITYAM 2027 - Coming Soon | Kala aur Sahit ka Sangam",
  description:
    "SAHITYAM 2027 is coming soon. Meet our guests and panelists, explore flagship attractions, and relive highlights in the gallery.",
  keywords: [
    "SAHITYAM",
    "2027",
    "SAHITYAM 2027",
    "SAHITYAM 2026",
    "art",
    "literature",
    "cultural fest",
    "Sahitya Society",
    "CGC University Mohali",
  ],
  openGraph: {
    title: "SAHITYAM 2027 - Coming Soon",
    description:
      "Where Art and Literature converge. SAHITYAM 2027 coming soon.",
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

      <main className="w-full relative min-h-screen text-aubergine">
        {/* ================= SCROLL-DRIVEN 3D LITERARY CENTERPIECE ================= */}
        <LiteraryExperienceSection />

        {/* ================= PANELISTS SECTION ================= */}
        <section id="panelists" className="relative z-20 py-10 sm:py-14 lg:py-16">
          <div className="max-w-6xl mx-auto text-center space-y-3 sm:space-y-4 px-4 sm:px-6 md:px-12 lg:px-20">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-aubergine">
              Meet Our Panelists
            </h2>
            <div className="h-1.5 w-20 sm:w-28 bg-mint rounded-full mx-auto shadow-sm"></div>
            <p className="text-base sm:text-lg md:text-xl text-aubergine-muted max-w-3xl mx-auto px-2 font-medium">
              Distinguished artists, scholars, and cultural icons who guided and
              inspired at SAHITYAM 2026.
            </p>
          </div>
          <div className="mt-6 sm:mt-8">
            <PanelistsGrid />
          </div>
        </section>

        {/* ================= SAHITYAM 2026 ATTRACTIONS SECTION ================= */}
        <section
          id="attractions"
          className="relative z-20 py-10 sm:py-14 lg:py-16 px-4 sm:px-6 md:px-12 lg:px-20"
        >
          <div className="max-w-6xl mx-auto relative z-10">
            {/* Section Header */}
            <div className="text-center mb-8 sm:mb-12 lg:mb-16">
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-aubergine mb-3 sm:mb-4">
                SAHITYAM 2026 Attractions
              </h2>
              <div className="h-1.5 sm:h-2 w-24 sm:w-32 bg-mint rounded-full mx-auto mb-4 sm:mb-6 shadow-sm"></div>
              <p className="text-base sm:text-lg md:text-xl text-aubergine-muted max-w-3xl mx-auto px-2 font-medium">
                Immerse yourself in a diverse array of cultural experiences and
                creative expressions
              </p>
            </div>

            {/* Attractions Layout (mobile-friendly, Sufi Night centered) */}
            <div className="relative isolate flex flex-col items-center gap-4 sm:grid sm:grid-cols-3 sm:gap-6 lg:gap-8 place-items-center overflow-visible mx-auto w-full max-w-[340px] sm:max-w-[560px] md:max-w-[760px] lg:max-w-[860px]">
              {/* Card 2 */}
              <div className="group relative z-10 order-1 sm:order-none w-full h-48 sm:w-40 sm:h-40 md:w-52 md:h-52 overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 hover:scale-[1.03] ring-2 ring-aubergine/15 hover:ring-aubergine/40">
                <div className="relative w-full h-full">
                  <Image
                    src="/Chai aur Kalam.jpg"
                    alt="Chai aur Kalam - Live Library"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
                    <h3 className="text-sm sm:text-base md:text-lg font-black text-white mb-1 leading-tight drop-shadow-lg">
                      चाय और कलम
                    </h3>
                    <p className="text-[11px] sm:text-xs md:text-sm text-gray-200 font-medium">
                      Live Library
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 3 */}
              <div className="group relative z-10 order-2 sm:order-none w-full h-48 sm:w-40 sm:h-40 md:w-52 md:h-52 overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 hover:scale-[1.03] ring-2 ring-aubergine/15 hover:ring-aubergine/40">
                <div className="relative w-full h-full">
                  <Image
                    src="/DigitalLibrary.avif"
                    alt="Digital Gyan Kosh - Digital Library"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
                    <h3 className="text-sm sm:text-base md:text-lg font-black text-white mb-1 leading-tight drop-shadow-lg">
                      डिजिटल ज्ञान कोष
                    </h3>
                    <p className="text-[11px] sm:text-xs md:text-sm text-gray-200 font-medium">
                      Digital Library
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 4 */}
              <div className="group relative z-10 order-4 sm:order-none w-full h-48 sm:w-40 sm:h-40 md:w-52 md:h-52 overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 hover:scale-[1.03] ring-2 ring-aubergine/15 hover:ring-aubergine/40">
                <div className="relative w-full h-full">
                  <Image
                    src="/ClayModelling.jpg"
                    alt="Mitti ki Kala - Clay Modelling"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
                    <h3 className="text-sm sm:text-base md:text-lg font-black text-white mb-1 leading-tight drop-shadow-lg">
                      मिट्टी की कला
                    </h3>
                    <p className="text-[11px] sm:text-xs md:text-sm text-gray-200 font-medium">
                      Clay Modelling
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 5 */}
              <div className="group relative z-10 order-5 sm:order-none w-full h-56 sm:w-40 sm:h-56 md:w-52 md:h-80 lg:h-96 overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 hover:scale-[1.03] ring-2 ring-aubergine/15 hover:ring-aubergine/40">
                <div className="relative w-full h-full">
                  <Image
                    src="/AuthorTalkShow.jpg"
                    alt="Author Talk Show"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
                    <h3 className="text-sm sm:text-base md:text-lg font-black text-white mb-1 leading-tight drop-shadow-lg">
                      Author Talk Show
                    </h3>
                    <p className="text-[11px] sm:text-xs md:text-sm text-gray-200 font-medium">
                      Literary Conversations
                    </p>
                  </div>
                </div>
              </div>

              {/* Center (Big) - Sufi Night */}
              <div className="relative z-20 order-3 sm:order-none w-full sm:w-auto sm:col-span-1">
                <div className="group relative w-full h-80 sm:w-64 sm:h-64 md:w-80 md:h-80 overflow-hidden rounded-3xl shadow-2xl hover:shadow-3xl transition-all duration-500 hover:scale-[1.03] ring-4 ring-mint/70 hover:ring-mint">
                  <div className="relative w-full h-full bg-aubergine">
                    <Image
                      src="/AfsanaKhan.jpeg"
                      alt="Afsana Khan - Sufi Night"
                      fill
                      className="object-cover object-top"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent"></div>
                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent opacity-40 transition-opacity duration-500 group-hover:opacity-60"></div>

                    <div className="absolute inset-0 flex flex-col items-center justify-end pb-4 sm:pb-6 md:pb-8 p-4 sm:p-5 md:p-6">
                      <h3 className="text-2xl sm:text-2xl md:text-3xl font-black text-white mb-1 sm:mb-2 text-center drop-shadow-2xl tracking-tight leading-none">
                        Sufi Night
                      </h3>
                      <p className="text-xs sm:text-xs md:text-sm text-gray-200 font-medium text-center drop-shadow-xl mb-2">
                        Mystical Music Evening
                      </p>
                      <p className="text-base sm:text-lg md:text-xl font-black text-mint text-center drop-shadow-lg mb-2 sm:mb-3">
                        ⭐ Afsana Khan ⭐
                      </p>
                      <a
                        href="https://www.instagram.com/itsafsanakhan/?hl=en"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-mint hover:bg-mint-hover text-aubergine text-xs sm:text-sm font-bold rounded-full hover:shadow-lg hover:scale-105 transition-all duration-300"
                      >
                        <svg
                          className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                        </svg>
                        Follow
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 6 */}
              <div className="group relative z-10 order-6 sm:order-none w-full h-56 sm:w-40 sm:h-56 md:w-52 md:h-80 lg:h-96 overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 hover:scale-[1.03] ring-2 ring-aubergine/15 hover:ring-aubergine/40">
                <div className="relative w-full h-full">
                  <Image
                    src="/Riwayat-e-Bharat.webp"
                    alt="Riwayat-e-Bharat - India's Heritage Stories"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
                    <h3 className="text-sm sm:text-base md:text-lg font-black text-white mb-1 leading-tight drop-shadow-lg">
                      Riwayat-e-Bharat
                    </h3>
                    <p className="text-[11px] sm:text-xs md:text-sm text-gray-200 font-medium">
                      Heritage Stories
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 7 */}
              <div className="group relative z-10 order-7 sm:order-none w-full h-48 sm:w-40 sm:h-40 md:w-52 md:h-52 overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 hover:scale-[1.03] ring-2 ring-aubergine/15 hover:ring-aubergine/40">
                <div className="relative w-full h-full">
                  <Image
                    src="/Kavi Sammelan.jpeg"
                    alt="Kavi Sammelan"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
                    <h3 className="text-sm sm:text-base md:text-lg font-black text-white mb-1 leading-tight drop-shadow-lg">
                      कवि सम्मेलन
                    </h3>
                    <p className="text-[11px] sm:text-xs md:text-sm text-gray-200 font-medium">
                      Poetry Congregation
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 8 */}
              <div className="group relative z-10 order-8 sm:order-none w-full h-48 sm:w-40 sm:h-40 md:w-52 md:h-52 overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 hover:scale-[1.03] ring-2 ring-aubergine/15 hover:ring-aubergine/40">
                <div className="relative w-full h-full">
                  <Image
                    src="/SwarSangam.jpeg"
                    alt="Swar Sangam - Live Jamming"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
                    <h3 className="text-sm sm:text-base md:text-lg font-black text-white mb-1 leading-tight drop-shadow-lg">
                      स्वर संगम
                    </h3>
                    <p className="text-[11px] sm:text-xs md:text-sm text-gray-200 font-medium">
                      Live Jamming Sessions
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 9 */}
              <div className="group relative z-10 order-9 sm:order-none w-full h-48 sm:w-40 sm:h-40 md:w-52 md:h-52 overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 hover:scale-[1.03] ring-2 ring-aubergine/15 hover:ring-aubergine/40">
                <div className="relative w-full h-full">
                  <Image
                    src="/VirasatBazar.jpg"
                    alt="Virasat Bazar"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
                    <h3 className="text-sm sm:text-base md:text-lg font-black text-white mb-1 leading-tight drop-shadow-lg">
                      Virasat Bazar
                    </h3>
                    <p className="text-[11px] sm:text-xs md:text-sm text-gray-200 font-medium">
                      Heritage Marketplace
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= ABOUT SAHITYA SOCIETY SECTION ================= */}
        <section
          id="about"
          className="relative z-20 py-16 sm:py-20 px-4 sm:px-6 md:px-12 lg:px-20"
        >
          <div className="max-w-5xl mx-auto">
            <div className="relative group">
              {/* Outer decorative glow */}
              <div className="absolute -inset-2 bg-aubergine/10 rounded-3xl blur-xl opacity-40 group-hover:opacity-60 transition-opacity duration-300"></div>

              <div className="relative bg-white/95 backdrop-blur-xl rounded-3xl shadow-xl p-6 sm:p-10 md:p-12 border border-aubergine/15 ring-1 ring-aubergine/10">
                <div className="flex flex-col items-center text-center space-y-4 sm:space-y-6">
                  {/* Society Logo */}
                  <div className="w-48 h-28 sm:w-56 sm:h-32 relative rounded-2xl overflow-hidden shadow-md group-hover:shadow-lg transition-all duration-300 bg-white ring-2 ring-aubergine/10">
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
                    <h3 className="text-2xl sm:text-3xl md:text-4xl font-black text-aubergine">
                      Sahitya Society
                    </h3>
                    <p className="text-xs sm:text-sm font-semibold text-aubergine-muted mt-1">
                      The Literary &amp; Creative Society • CGC University, Mohali
                    </p>
                    <div className="h-1 w-20 bg-mint rounded-full mx-auto mt-2"></div>
                  </div>

                  {/* Description */}
                  <p className="text-sm sm:text-base md:text-lg leading-relaxed max-w-3xl text-aubergine-muted font-medium px-2">
                    Sahitya Society is dedicated to fostering intellectual
                    excellence, creative expression, and confident communication
                    among students. The society actively promotes debate,
                    creative writing, poetry, public speaking, theatre, and
                    quizzes, offering a refined platform for young minds to
                    explore ideas and sharpen perspectives.
                  </p>

                  {/* Quick Highlights */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 w-full max-w-2xl pt-2">
                    <div className="bg-buttercream-soft rounded-xl p-3 sm:p-4 border border-aubergine/15 text-center">
                      <div className="text-2xl font-black text-aubergine">5+</div>
                      <div className="text-xs text-aubergine-muted font-semibold">
                        Years of Excellence
                      </div>
                    </div>
                    <div className="bg-buttercream-soft rounded-xl p-3 sm:p-4 border border-aubergine/15 text-center">
                      <div className="text-2xl font-black text-aubergine">
                        100+
                      </div>
                      <div className="text-xs text-aubergine-muted font-semibold">
                        Events Organized
                      </div>
                    </div>
                    <div className="bg-buttercream-soft rounded-xl p-3 sm:p-4 border border-aubergine/15 text-center">
                      <div className="text-2xl font-black text-aubergine">
                        3000+
                      </div>
                      <div className="text-xs text-aubergine-muted font-semibold">
                        Participants Reached
                      </div>
                    </div>
                  </div>

                  {/* Society Contact */}
                  <div className="pt-2 text-xs text-aubergine-muted">
                    <span>For queries and society associations: </span>
                    <a
                      href="mailto:sahitya.society@cgcuniversity.in"
                      className="text-aubergine font-semibold underline decoration-mint decoration-2 underline-offset-2 hover:text-aubergine-light"
                    >
                      sahitya.society@cgcuniversity.in
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= PARTNERS SECTION ================= */}
        <section id="partners" className="relative z-20 py-6 sm:py-8 lg:py-10">
          <PartnerScroll />
        </section>
      </main>

      {/* Clean Footer */}
      <Footer />
    </>
  );
}
