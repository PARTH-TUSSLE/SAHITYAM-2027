import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "via.placeholder.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    minimumCacheTTL: 60,
  },
  async redirects() {
    return [
      {
        source: "/events",
        destination: "/#highlights",
        permanent: false,
      },
      {
        source: "/schedule",
        destination: "/#highlights",
        permanent: false,
      },
      {
        source: "/gallery",
        destination: "/#highlights",
        permanent: false,
      },
      {
        source: "/login",
        destination: "/",
        permanent: false,
      },
      {
        source: "/register",
        destination: "/",
        permanent: false,
      },
      {
        source: "/admin",
        destination: "/",
        permanent: false,
      },
      {
        source: "/profile",
        destination: "/",
        permanent: false,
      },
      {
        source: "/contact",
        destination: "/",
        permanent: false,
      },
    ];
  },
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
  experimental: {
    optimizePackageImports: ["@/components", "lucide-react"],
  },
};

export default nextConfig;
