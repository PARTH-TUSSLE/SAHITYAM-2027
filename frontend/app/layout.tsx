import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Edu_VIC_WA_NT_Hand } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { Toaster } from "react-hot-toast";
import ErrorBoundary from "@/components/ErrorBoundary";
import BackgroundMusicPlayer from "@/components/BackgroundMusicPlayer";

const spaceGrotesk = Space_Grotesk({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});

const eduHand = Edu_VIC_WA_NT_Hand({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-edu-hand",
});

export const metadata: Metadata = {
  title: "SAHITYAM 2027 - Coming Soon | Relive SAHITYAM 2026 Highlights",
  description:
    "SAHITYAM 2027 is coming soon! Relive the cherished memories, photo galleries, and performances from SAHITYAM 2026 organized by Sahitya Society.",
  keywords: [
    "SAHITYAM 2027",
    "SAHITYAM 2026",
    "literature festival",
    "Sahitya Society",
    "art",
    "literature",
    "cultural event",
    "highlights",
    "gallery",
  ],
  authors: [{ name: "Sahitya Society" }],
  icons: {
    icon: [{ url: "/sahityamlogo.png" }, { url: "/favicon.ico" }],
    apple: "/sahityamlogo.png",
  },
  openGraph: {
    title: "SAHITYAM 2027 - Coming Soon | SAHITYAM 2026 Highlights",
    description:
      "SAHITYAM 2027 is coming soon! Explore the photo and video highlights from the grand SAHITYAM 2026 festival.",
    type: "website",
    locale: "en_US",
    siteName: "SAHITYAM 2027",
    images: ["/sahityamlogo.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "SAHITYAM 2027 - Coming Soon | SAHITYAM 2026 Highlights",
    description:
      "SAHITYAM 2027 is coming soon! Explore the photo and video highlights from SAHITYAM 2026.",
    images: ["/sahityamlogo.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full w-full overflow-x-clip ${spaceGrotesk.variable} ${eduHand.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Edu+VIC+WA+NT+Hand:wght@400..700&family=Space+Grotesk:wght@300..700&display=swap"
          rel="stylesheet"
        />
        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-2D75SV5JMJ"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-2D75SV5JMJ');
          `}
        </Script>
      </head>
      <body
        className={`${spaceGrotesk.className} antialiased font-sans overflow-x-clip`}
      >
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "#fff",
              color: "#1f2937",
              padding: "16px",
              borderRadius: "12px",
              boxShadow:
                "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
            },
            success: {
              iconTheme: {
                primary: "#10b981",
                secondary: "#fff",
              },
              style: {
                border: "2px solid #10b981",
              },
            },
            error: {
              iconTheme: {
                primary: "#ef4444",
                secondary: "#fff",
              },
              style: {
                border: "2px solid #ef4444",
              },
            },
          }}
        />

        <ErrorBoundary>
          <AuthProvider>
            <BackgroundMusicPlayer />
            <div className="relative z-10">{children}</div>
          </AuthProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
