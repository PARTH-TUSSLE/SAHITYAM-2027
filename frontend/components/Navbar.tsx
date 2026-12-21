"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    router.push("/");
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/events", label: "Events" },
    { href: "/schedule", label: "Schedule" },
    { href: "/gallery", label: "Gallery" },
    { href: "/contact", label: "Contact" },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-buttercream/95 backdrop-blur-md border-b border-aubergine/15 shadow-md shadow-aubergine/5 py-2.5"
          : "bg-buttercream/90 backdrop-blur-sm border-b border-aubergine/10 py-3.5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 flex items-center justify-between">
        {/* Logo Section */}
        <Link href="/" className="group flex items-center gap-2 shrink-0">
          <Image
            src="/sahityamlogo.png"
            alt="SAHITYAM Logo"
            width={160}
            height={60}
            className="object-contain transition-transform duration-300 group-hover:scale-105 h-11 sm:h-13 w-auto"
            priority
            unoptimized
          />
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden lg:flex items-center gap-1.5">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-3.5 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                isActive(link.href)
                  ? "bg-aubergine text-buttercream shadow-sm"
                  : "text-aubergine hover:text-aubergine hover:bg-aubergine/10"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop Auth / CTA */}
        <div className="hidden lg:flex items-center gap-2.5">
          {isAuthenticated && user ? (
            <>
              {user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className={`px-3.5 py-2 rounded-full text-sm font-bold transition-all ${
                    isActive("/admin")
                      ? "bg-aubergine text-buttercream shadow-md"
                      : "bg-aubergine/10 text-aubergine border border-aubergine/20 hover:bg-aubergine/15"
                  }`}
                >
                  Admin
                </Link>
              )}
              <Link
                href="/profile"
                className={`px-4 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-1.5 ${
                  isActive("/profile")
                    ? "bg-aubergine text-buttercream shadow-md"
                    : "bg-aubergine/10 text-aubergine border border-aubergine/20 hover:bg-aubergine/15"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-mint"></span>
                <span className="max-w-[120px] truncate">
                  {user.name || user.username}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded-full text-sm font-semibold text-gray-600 hover:text-red-600 hover:bg-red-50 border border-gray-200 hover:border-red-200 transition-all"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 rounded-full text-sm font-bold text-aubergine hover:bg-aubergine/10 border border-aubergine/25 transition-all"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-5 py-2 rounded-full bg-mint hover:bg-mint-hover text-aubergine text-sm font-bold shadow-md shadow-mint/30 hover:shadow-lg hover:scale-105 transition-all duration-300"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="lg:hidden p-2 rounded-xl text-aubergine hover:bg-aubergine/10 border border-aubergine/15 transition-colors"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? (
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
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
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-buttercream/95 backdrop-blur-md border-t border-aubergine/15 shadow-lg px-4 py-4 space-y-2">
          <div className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  isActive(link.href)
                    ? "bg-aubergine text-buttercream"
                    : "text-aubergine hover:bg-aubergine/10"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-aubergine/15 flex flex-col gap-2">
            {isAuthenticated && user ? (
              <>
                {user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="px-4 py-2.5 rounded-xl text-sm font-bold bg-aubergine/10 text-aubergine border border-aubergine/20 text-center"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <Link
                  href="/profile"
                  className="px-4 py-2.5 rounded-xl text-sm font-bold bg-aubergine text-buttercream text-center"
                >
                  Profile ({user.name || user.username})
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-red-600 bg-red-50 border border-red-200 text-center"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  className="px-4 py-2.5 rounded-xl text-sm font-bold text-aubergine bg-buttercream-soft border border-aubergine/20 text-center"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2.5 rounded-xl text-sm font-bold text-aubergine bg-mint hover:bg-mint-hover text-center shadow-md"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
