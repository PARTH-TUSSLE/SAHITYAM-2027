"use client";

import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  type CSSProperties,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowRight, ArrowUpRight } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/schedule", label: "Schedule" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

const EASE_OUT = "ease-[var(--ease-out-emil)]";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [hasPlayedSheen, setHasPlayedSheen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [indicator, setIndicator] = useState({
    left: 0,
    width: 0,
    ready: false,
  });
  const { user, isAuthenticated, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const linkRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const linksBarRef = useRef<HTMLDivElement | null>(null);
  const isScrolledRef = useRef(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const menuPanelRef = useRef<HTMLDivElement | null>(null);

  const isActive = useCallback(
    (href: string) =>
      href === "/" ? pathname === "/" : pathname?.startsWith(href),
    [pathname]
  );

  const activeIndex = NAV_LINKS.findIndex((link) => isActive(link.href));

  // Scroll state: pill materialises after a small scroll.
  // Two thresholds add hysteresis so bounce near the top does not flip the state.
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      const next = isScrolledRef.current ? y > 6 : y > 16;
      if (next !== isScrolledRef.current) {
        isScrolledRef.current = next;
        setIsScrolled(next);
      }
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Play the sheen sweep only the first time the bar turns into a pill
  useEffect(() => {
    if (!isScrolled || hasPlayedSheen) return;
    const timer = window.setTimeout(() => setHasPlayedSheen(true), 800);
    return () => window.clearTimeout(timer);
  }, [isScrolled, hasPlayedSheen]);

  // Lock page scroll while the mobile menu is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileMenuOpen]);

  // Move focus into the open menu; give it back to the button on close
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const panel = menuPanelRef.current;
    const focusTimer = window.setTimeout(() => {
      panel?.querySelector<HTMLElement>("a, button")?.focus();
    }, 60);
    return () => {
      window.clearTimeout(focusTimer);
      if (panel?.contains(document.activeElement)) {
        menuButtonRef.current?.focus();
      }
    };
  }, [mobileMenuOpen]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Escape closes the mobile menu; growing to desktop closes it too
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [mobileMenuOpen]);

  // Sliding active pill: measured from the live link
  const updateIndicator = useCallback(() => {
    const el = activeIndex >= 0 ? linkRefs.current[activeIndex] : null;
    if (!el) {
      setIndicator((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }
    const next = {
      left: el.offsetLeft,
      width: el.offsetWidth,
      ready: true,
    };
    setIndicator((prev) =>
      prev.ready && prev.left === next.left && prev.width === next.width
        ? prev
        : next
    );
  }, [activeIndex]);

  useEffect(() => {
    updateIndicator();
  }, [updateIndicator]);

  useEffect(() => {
    const bar = linksBarRef.current;
    window.addEventListener("resize", updateIndicator);
    let observer: ResizeObserver | undefined;
    if (bar && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateIndicator);
      observer.observe(bar);
    }
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(updateIndicator).catch(() => {});
    }
    return () => {
      window.removeEventListener("resize", updateIndicator);
      observer?.disconnect();
    };
  }, [updateIndicator]);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    router.push("/");
  };

  const itemDelay = (i: number): CSSProperties => ({
    transitionDelay: mobileMenuOpen ? `${40 + i * 24}ms` : "0ms",
  });

  const staggerItem =
    "transition-[opacity,transform] duration-200 ease-[var(--ease-out-emil)] group-data-[open=false]:translate-y-1.5 group-data-[open=false]:opacity-0";

  const focusRing =
    "outline-none focus-visible:ring-2 focus-visible:ring-aubergine/50 focus-visible:ring-offset-2 focus-visible:ring-offset-buttercream";

  const pressable =
    "transition-[transform,background-color,color,border-color,box-shadow] duration-200 ease-[var(--ease-out-emil)] active:scale-[0.97]";

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Dim scrim behind the mobile menu */}
      <div
        aria-hidden="true"
        onClick={() => setMobileMenuOpen(false)}
        data-open={mobileMenuOpen}
        className={`fixed inset-0 bg-aubergine/25 backdrop-blur-[2px] transition-opacity duration-200 ${EASE_OUT} data-[open=false]:pointer-events-none data-[open=false]:opacity-0 lg:hidden`}
      />

      <div
        className={`relative mx-auto transition-[max-width,margin,padding] duration-500 ease-[var(--ease-drawer)] ${
          isScrolled
            ? "mt-3 max-w-[1100px] px-3 sm:px-4"
            : "mt-0 max-w-full px-0"
        }`}
      >
        <nav
          aria-label="Main"
          className={`relative mx-auto overflow-hidden transition-[height,max-width,border-radius,background-color,box-shadow,border-color] duration-500 ease-[var(--ease-spring)] backdrop-blur-xl backdrop-saturate-150 ${
            isScrolled
              ? "h-14 rounded-full border border-white/60 bg-buttercream/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_16px_38px_-14px_rgba(36,17,46,0.35),0_2px_6px_-2px_rgba(36,17,46,0.12)]"
              : "h-[68px] rounded-none border border-transparent border-b-aubergine/10 bg-buttercream/75 shadow-none"
          }`}
        >
          {/* Light sweep that plays once when the bar turns into a pill */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[inherit]"
          >
            <span
              className={`absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/60 to-transparent ${
                isScrolled && !hasPlayedSheen ? "animate-nav-sheen" : "opacity-0"
              }`}
            />
          </span>
          <div className="relative mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 md:px-10">
            {/* Logo: shrinks a little as the bar condenses into a pill */}
            <Link
              href="/"
              aria-label="SAHITYAM home"
              className={`group flex shrink-0 items-center rounded-full ${focusRing}`}
            >
              <span
                className={`flex origin-left items-center transition-transform duration-500 ease-[var(--ease-drawer)] ${
                  isScrolled ? "scale-[0.82]" : "scale-100"
                }`}
              >
                <Image
                  src="/sahityamlogo.png"
                  alt="SAHITYAM Logo"
                  width={160}
                  height={60}
                  className={`h-10 w-auto object-contain transition-transform duration-200 ${EASE_OUT} active:scale-[0.97] sm:h-11`}
                  priority
                  unoptimized
                />
              </span>
            </Link>

            {/* Desktop links with sliding active pill */}
            <div
              ref={linksBarRef}
              className="relative hidden items-center gap-0.5 lg:flex"
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-1 left-0 z-0 rounded-full bg-aubergine shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_5px_14px_-5px_rgba(36,17,46,0.55)] transition-[transform,width,opacity] duration-300 ${EASE_OUT} ${
                  indicator.ready ? "opacity-100" : "opacity-0"
                }`}
                style={{
                  width: indicator.width,
                  transform: `translateX(${indicator.left}px)`,
                }}
              />
              {NAV_LINKS.map((link, i) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    ref={(el) => {
                      linkRefs.current[i] = el;
                    }}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative z-10 rounded-full px-4 py-2 text-[13.5px] font-semibold tracking-[-0.01em] transition-[color,background-color] duration-200 ${EASE_OUT} ${focusRing} ${
                      active
                        ? "text-buttercream"
                        : "text-aubergine/70 hover:bg-aubergine/[0.06] hover:text-aubergine"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>

            {/* Desktop auth / CTA */}
            <div className="hidden items-center gap-2 lg:flex">
              {isAuthenticated && user ? (
                <>
                  {user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      aria-current={isActive("/admin") ? "page" : undefined}
                      className={`rounded-full px-4 py-2 text-[13.5px] font-bold ${focusRing} ${pressable} ${
                        isActive("/admin")
                          ? "bg-aubergine text-buttercream shadow-[0_6px_16px_-6px_rgba(36,17,46,0.6)]"
                          : "border border-aubergine/15 bg-white/50 text-aubergine hover:border-aubergine/25 hover:bg-white/80"
                      }`}
                    >
                      Admin
                    </Link>
                  )}
                  <Link
                    href="/profile"
                    aria-current={isActive("/profile") ? "page" : undefined}
                    className={`flex items-center gap-2 rounded-full px-4 py-2 text-[13.5px] font-bold ${focusRing} ${pressable} ${
                      isActive("/profile")
                        ? "bg-aubergine text-buttercream shadow-[0_6px_16px_-6px_rgba(36,17,46,0.6)]"
                        : "border border-aubergine/15 bg-white/50 text-aubergine hover:border-aubergine/25 hover:bg-white/80"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-mint shadow-[0_0_0_3px_rgba(198,238,0,0.3)]"
                    />
                    <span className="max-w-[120px] truncate">
                      {user.name || user.username}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className={`rounded-full border border-aubergine/12 px-4 py-2 text-[13.5px] font-semibold text-aubergine/70 hover:border-red-200 hover:bg-red-50 hover:text-red-600 ${focusRing} ${pressable}`}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className={`rounded-full border border-aubergine/18 px-4 py-2 text-[13.5px] font-bold text-aubergine/85 hover:border-aubergine/30 hover:bg-white/60 hover:text-aubergine ${focusRing} ${pressable}`}
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className={`group inline-flex items-center gap-1.5 rounded-full bg-mint px-5 py-2.5 text-[13.5px] font-bold text-aubergine shadow-[0_6px_18px_-6px_rgba(198,238,0,0.9)] hover:bg-mint-hover hover:shadow-[0_10px_24px_-8px_rgba(198,238,0,0.95)] ${focusRing} ${pressable}`}
                  >
                    Register
                    <ArrowRight
                      aria-hidden="true"
                      className={`h-4 w-4 transition-transform duration-200 ${EASE_OUT} group-hover:translate-x-0.5`}
                    />
                  </Link>
                </>
              )}
            </div>

            {/* Mobile menu button: two lines that morph into an X */}
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              className={`relative grid h-11 w-11 shrink-0 place-items-center rounded-full border border-aubergine/12 bg-white/60 text-aubergine shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_2px_8px_-2px_rgba(36,17,46,0.15)] hover:bg-white/85 active:scale-[0.94] transition-[transform,background-color] duration-150 ${EASE_OUT} ${focusRing} lg:hidden`}
            >
              <span aria-hidden="true" className="relative block h-4 w-5">
                <span
                  className={`absolute left-0 top-[3px] h-[2px] w-5 origin-center rounded-full bg-current transition-transform duration-300 ${EASE_OUT} ${
                    mobileMenuOpen ? "translate-y-[4px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`absolute bottom-[3px] left-0 h-[2px] w-5 origin-center rounded-full bg-current transition-transform duration-300 ${EASE_OUT} ${
                    mobileMenuOpen ? "-translate-y-[4px] -rotate-45" : ""
                  }`}
                />
              </span>
            </button>
          </div>
        </nav>

        {/* Mobile menu panel */}
        <div
          ref={menuPanelRef}
          id="mobile-menu"
          data-open={mobileMenuOpen}
          inert={!mobileMenuOpen}
          className={`group absolute inset-x-3 top-[calc(100%+8px)] origin-top rounded-[26px] border border-white/60 bg-buttercream/95 p-2.5 shadow-[0_24px_60px_-24px_rgba(36,17,46,0.45)] backdrop-blur-xl transition-[opacity,transform] duration-200 ${EASE_OUT} data-[open=false]:pointer-events-none data-[open=false]:-translate-y-2 data-[open=false]:scale-[0.98] data-[open=false]:opacity-0 sm:inset-x-4 lg:hidden`}
        >
          <div className="flex max-h-[calc(100dvh-6.5rem)] flex-col gap-0.5 overflow-y-auto">
            {NAV_LINKS.map((link, i) => {
              const active = isActive(link.href);
              return (
                <div key={link.href} style={itemDelay(i)} className={staggerItem}>
                  <Link
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between rounded-2xl px-4 py-3 text-[15px] font-semibold tracking-[-0.01em] transition-[color,background-color] duration-150 ${focusRing} ${
                      active
                        ? "bg-aubergine text-buttercream shadow-[0_8px_20px_-8px_rgba(36,17,46,0.55)]"
                        : "text-aubergine/80 hover:bg-aubergine/[0.06] hover:text-aubergine active:bg-aubergine/10"
                    }`}
                  >
                    <span>{link.label}</span>
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-mint"
                      />
                    ) : (
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-4 w-4 text-aubergine/30"
                      />
                    )}
                  </Link>
                </div>
              );
            })}

            <div
              style={itemDelay(NAV_LINKS.length)}
              className={`mt-2 border-t border-aubergine/10 pt-2 ${staggerItem}`}
            >
              {isAuthenticated && user ? (
                <div className="flex flex-col gap-1.5">
                  {user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between rounded-2xl border border-aubergine/15 bg-white/60 px-4 py-3 text-[15px] font-bold text-aubergine ${focusRing} transition-colors duration-150 hover:bg-white`}
                    >
                      Admin dashboard
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-4 w-4 text-aubergine/35"
                      />
                    </Link>
                  )}
                  <Link
                    href="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 rounded-2xl bg-aubergine px-4 py-3 text-[15px] font-bold text-buttercream shadow-[0_8px_20px_-8px_rgba(36,17,46,0.55)] ${focusRing}`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full bg-mint shadow-[0_0_0_3px_rgba(198,238,0,0.3)]"
                    />
                    <span className="truncate">
                      Profile · {user.name || user.username}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className={`rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[15px] font-semibold text-red-600 active:scale-[0.98] transition-[transform,background-color] duration-150 ${EASE_OUT} ${focusRing}`}
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-2xl border border-aubergine/15 bg-white/60 px-4 py-3 text-center text-[15px] font-bold text-aubergine transition-[transform,background-color] duration-150 active:scale-[0.97] hover:bg-white ${EASE_OUT} ${focusRing}`}
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-2xl bg-mint px-4 py-3 text-center text-[15px] font-bold text-aubergine shadow-[0_8px_20px_-8px_rgba(198,238,0,0.95)] transition-[transform,background-color] duration-150 active:scale-[0.97] hover:bg-mint-hover ${EASE_OUT} ${focusRing}`}
                  >
                    Register
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
