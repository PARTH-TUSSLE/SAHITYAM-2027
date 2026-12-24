"use client";

import React from "react";

export interface CurvedCarouselItem {
  id?: string;
  image: string;
  title: string;
  alt?: string;
  isVideo?: boolean;
}

export interface CurvedCarouselProps {
  items: CurvedCarouselItem[];
  curve?: number;
  autoplay?: boolean;
  speed?: number;
  direction?: "Left" | "Right";
  showCaptions?: boolean;
  showNumbers?: boolean;
  cardWidth?: number;
  cardHeight?: number;
  gap?: number;
  radius?: number;
  momentum?: number;
  cardFill?: string;
  cardBorder?: string;
  captionSize?: number;
  captionWeight?: number;
  captionColor?: string;
  captionPadding?: number;
  captionFade?: number;
  height?: number;
  onItemClick?: (item: CurvedCarouselItem, index: number) => void;
  className?: string;
}

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

const modulo = (v: number, total: number) =>
  total > 0 ? ((v % total) + total) % total : 0;

function preloadImage(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  const cached = imageCache.get(src);
  if (cached) return cached;

  const pending = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.decoding = "async";
    const done = (result: HTMLImageElement | null) => {
      img.onload = null;
      img.onerror = null;
      resolve(result);
    };
    img.onload = () =>
      done(img.naturalWidth && img.naturalHeight ? img : null);
    img.onerror = () => done(null);
    img.src = src;
  });

  imageCache.set(src, pending);
  if (imageCache.size > 120) {
    const firstKey = imageCache.keys().next().value;
    if (firstKey) imageCache.delete(firstKey);
  }
  return pending;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
) {
  const r = clamp(radius, 0, Math.min(w, h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function renderCardCanvas(
  slide: CurvedCarouselItem,
  image: HTMLImageElement | null,
  opts: {
    w: number;
    h: number;
    density: number;
    radius: number;
    cardFill: string;
    cardBorder: string;
    showCaptions: boolean;
    captionSize: number;
    captionWeight: number;
    captionColor: string;
    captionPadding: number;
    captionFade: number;
    fontFamily: string;
  }
): HTMLCanvasElement {
  const card = document.createElement("canvas");
  card.width = Math.max(1, Math.round(opts.w * opts.density));
  card.height = Math.max(1, Math.round(opts.h * opts.density));
  const ctx = card.getContext("2d");
  if (!ctx) return card;

  ctx.setTransform(opts.density, 0, 0, opts.density, 0, 0);
  ctx.clearRect(0, 0, opts.w, opts.h);

  ctx.save();
  drawRoundedRect(ctx, 0, 0, opts.w, opts.h, opts.radius);
  ctx.clip();

  ctx.fillStyle = opts.cardFill;
  ctx.fillRect(0, 0, opts.w, opts.h);

  if (image) {
    const cover = Math.max(
      opts.w / image.naturalWidth,
      opts.h / image.naturalHeight
    );
    const cw = opts.w / cover;
    const ch = opts.h / cover;
    ctx.drawImage(
      image,
      (image.naturalWidth - cw) / 2,
      (image.naturalHeight - ch) / 2,
      cw,
      ch,
      0,
      0,
      opts.w,
      opts.h
    );
  }

  // Video play indicator badge
  if (slide.isVideo) {
    const cx = opts.w / 2;
    const cy = opts.h / 2;
    const badgeR = Math.min(opts.w, opts.h) * 0.12;
    ctx.beginPath();
    ctx.arc(cx, cy, badgeR, 0, Math.PI * 2);
    ctx.fillStyle = "#C6EE00";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(255,255,255,0.65)";
    ctx.stroke();

    const tri = badgeR * 0.42;
    ctx.beginPath();
    ctx.moveTo(cx - tri * 0.55, cy - tri * 0.8);
    ctx.lineTo(cx + tri * 0.9, cy);
    ctx.lineTo(cx - tri * 0.55, cy + tri * 0.8);
    ctx.closePath();
    ctx.fillStyle = "#24112E";
    ctx.fill();
  }

  if (opts.showCaptions && slide.title) {
    const inset = Math.max(0, opts.captionPadding);
    const fadeHeight = Math.max(92, inset + opts.captionSize + 38);
    const fade = ctx.createLinearGradient(0, opts.h - fadeHeight, 0, opts.h);
    fade.addColorStop(0, "rgba(36, 17, 46, 0)");
    fade.addColorStop(1, `rgba(36, 17, 46, ${clamp(opts.captionFade, 0, 1)})`);
    ctx.fillStyle = fade;
    ctx.fillRect(0, opts.h - fadeHeight, opts.w, fadeHeight);

    ctx.fillStyle = opts.captionColor;
    ctx.textBaseline = "alphabetic";
    ctx.font = `${opts.captionWeight} ${opts.captionSize}px ${opts.fontFamily}`;
    ctx.textAlign = "left";

    const allowance = opts.w - inset * 2;
    let label = slide.title;
    while (label.length > 1 && ctx.measureText(label).width > allowance) {
      label = label.slice(0, -1);
    }
    if (label !== slide.title) label += "…";

    const metrics = ctx.measureText(label);
    ctx.fillText(label, inset, opts.h - inset - metrics.actualBoundingBoxDescent);
  }

  ctx.strokeStyle = opts.cardBorder;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  return card;
}

/**
 * CurvedCarousel — cylindrical perspective canvas carousel
 * Ported from Framer module CurvedCarousel-6Vfn6S.js@CFLWGhRLCdNq6k2tnwOY.
 * Upgraded to per-card offscreen canvases so 50+ high-res slides stay razor sharp.
 */
export default function CurvedCarousel({
  items,
  curve = 0.45,
  autoplay = true,
  speed = 36,
  direction = "Left",
  showCaptions = true,
  cardWidth = 270,
  cardHeight = 360,
  gap = 34,
  radius = 18,
  momentum = 0.92,
  cardFill = "#24112E",
  cardBorder = "rgba(36, 17, 46, 0.14)",
  captionSize = 14,
  captionWeight = 600,
  captionColor = "#FFFDF5",
  captionPadding = 16,
  captionFade = 0.72,
  height = 540,
  onItemClick,
  className = "",
}: CurvedCarouselProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const cardsRef = React.useRef<HTMLCanvasElement[]>([]);
  const drawRef = React.useRef<() => void>(() => {});
  const motionRef = React.useRef({
    offset: 0,
    velocity: 0,
    pointer: -1,
    startX: 0,
    lastX: 0,
    time: 0,
    resume: 0,
    keyboard: false,
    moved: false,
  });

  const [size, setSize] = React.useState({ width: 1392, height });
  const [ready, setReady] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const [focusVisible, setFocusVisible] = React.useState(false);
  const [paused, setPaused] = React.useState(false);
  const [reduced, setReduced] = React.useState(false);
  const [inView, setInView] = React.useState(true);
  const [pageVisible, setPageVisible] = React.useState(true);

  const instructionsId = React.useId();

  // Reserve only the vertical arc drop (lift) so rows can sit close together
  const liftCap = clamp(curve, 0, 1.5) * 110;
  const scale = Math.min(
    1,
    Math.max(120, size.width * 0.68) / Math.max(1, cardWidth),
    Math.max(140, size.height - 2 * liftCap - 16) / Math.max(1, cardHeight)
  );
  const w = Math.max(80, cardWidth * scale);
  const h = Math.max(90, cardHeight * scale);
  const pitch = w + Math.max(8, gap * scale);
  const total = Math.max(1, items.length * pitch);

  // Precompute per-column cylindrical arc & perspective projection
  const projection = React.useMemo(() => {
    const columns = Math.ceil(size.width);
    const rows = new Float64Array(columns * 4);
    const half = Math.max(260, size.width / 2);
    const bend = clamp(curve, 0, 1.5);
    const perspective = Math.max(900, size.width * 1.15);
    const lift = Math.min(bend * 110, Math.max(0, (size.height - h) / 2 + 12));
    const arc = (x: number) => x * (1 + bend * 0.2 * Math.pow(x / half, 2));

    for (let column = 0; column < columns; column++) {
      const x = column - size.width / 2;
      const normal = (x + 0.5) / half;
      const projected =
        perspective / (perspective + bend * 210 * normal * normal);
      const i = column * 4;
      rows[i] = arc(x) + w / 2;
      rows[i + 1] = arc(x + 1) - arc(x);
      rows[i + 2] = size.height / 2 - lift * normal * normal - h * 0.5 * projected;
      rows[i + 3] = h * projected;
    }
    return rows;
  }, [size.width, size.height, w, h, curve]);

  // Reset offset when dataset changes
  React.useEffect(() => {
    motionRef.current.offset = 0;
    motionRef.current.velocity = 0;
  }, [items]);

  // Core draw function
  drawRef.current = () => {
    const surface = canvasRef.current;
    const cards = cardsRef.current;
    if (!surface || !cards.length || items.length === 0) return;

    const ctx = surface.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pw = Math.max(1, Math.round(size.width * dpr));
    const ph = Math.max(1, Math.round(size.height * dpr));
    if (surface.width !== pw) surface.width = pw;
    if (surface.height !== ph) surface.height = ph;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size.width, size.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    for (let x = 0, i = 0; i < projection.length; x++, i += 4) {
      const source = modulo(projection[i] - motionRef.current.offset, total);
      const span = projection[i + 1];
      const slideIdx = Math.floor(source / pitch);
      const localX = source - slideIdx * pitch;

      // Only draw columns that fall within the card width (skip the transparent gap)
      if (localX < w && slideIdx < cards.length) {
        const card = cards[slideIdx];
        if (!card || card.width === 0) continue;
        const density = card.width / w;
        const remaining = w - localX;
        const sliceW = Math.min(span, remaining);
        const destW = (sliceW / span) + 0.25;
        ctx.drawImage(
          card,
          localX * density,
          0,
          Math.max(0.5, sliceW * density),
          card.height,
          x,
          projection[i + 2],
          destW,
          projection[i + 3]
        );
      }
    }
  };

  // Build crisp per-card canvases progressively so the carousel appears immediately
  React.useEffect(() => {
    const host = rootRef.current;
    if (!host || items.length === 0) return;

    let cancelled = false;
    const density = Math.min(2, window.devicePixelRatio || 1.5);
    const fontFamily = getComputedStyle(host).fontFamily || "sans-serif";
    const opts = {
      w,
      h,
      density,
      radius,
      cardFill,
      cardBorder,
      showCaptions,
      captionSize,
      captionWeight,
      captionColor,
      captionPadding,
      captionFade,
      fontFamily,
    };

    // Initial placeholder cards
    cardsRef.current = items.map((slide) =>
      renderCardCanvas(slide, null, opts)
    );
    drawRef.current();

    // Load images and update each card as it resolves
    let loadedCount = 0;
    let rafPending = false;
    const scheduleDraw = () => {
      if (cancelled || rafPending) return;
      rafPending = true;
      requestAnimationFrame(() => {
        rafPending = false;
        if (!cancelled) {
          drawRef.current();
          setReady(true);
        }
      });
    };

    items.forEach((slide, idx) => {
      preloadImage(slide.image).then((img) => {
        if (cancelled) return;
        cardsRef.current[idx] = renderCardCanvas(slide, img, opts);
        loadedCount++;
        if (loadedCount <= 8 || loadedCount % 3 === 0 || loadedCount === items.length) {
          scheduleDraw();
        }
      });
    });

    return () => {
      cancelled = true;
    };
  }, [
    items,
    w,
    h,
    radius,
    cardFill,
    cardBorder,
    showCaptions,
    captionSize,
    captionWeight,
    captionColor,
    captionPadding,
    captionFade,
  ]);

  // Observe size, intersection, reduced motion, and tab visibility
  React.useEffect(() => {
    const host = rootRef.current;
    if (!host) return;

    const resize = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height });
      }
    });
    resize.observe(host);

    const intersection = new IntersectionObserver((entries) => {
      setInView(entries[0]?.isIntersecting ?? true);
    });
    intersection.observe(host);

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReduced(media.matches);
    const updateVisibility = () => setPageVisible(!document.hidden);

    updateMotion();
    updateVisibility();
    media.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);

    return () => {
      resize.disconnect();
      intersection.disconnect();
      media.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  // Redraw when projection changes
  React.useEffect(() => {
    drawRef.current();
  }, [projection, ready]);

  // Animation loop
  React.useEffect(() => {
    if (!inView || !pageVisible || items.length === 0) return;

    let frame = 0;
    let last = 0;

    const tick = (now: number) => {
      const dt = last ? Math.min(0.04, (now - last) / 1000) : 1 / 60;
      last = now;
      const m = motionRef.current;

      if (m.pointer < 0) {
        const automatic =
          autoplay && !paused && !reduced && !m.keyboard && now > m.resume;
        const target = automatic
          ? clamp(speed, 0, 300) * (direction === "Left" ? -1 : 1)
          : 0;
        m.velocity = reduced
          ? 0
          : m.velocity +
            (target - m.velocity) *
              (1 - Math.pow(clamp(momentum, 0.7, 0.98), dt * 60));

        if (Math.abs(m.velocity) > 0.01) {
          m.offset = modulo(m.offset + m.velocity * dt, total);
          drawRef.current();
        }
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, pageVisible, paused, reduced, autoplay, speed, direction, momentum, total, items.length]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !event.isPrimary) return;
    Object.assign(motionRef.current, {
      pointer: event.pointerId,
      startX: event.clientX,
      lastX: event.clientX,
      time: performance.now(),
      velocity: 0,
      keyboard: false,
      moved: false,
    });
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    setFocusVisible(false);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const m = motionRef.current;
    if (m.pointer !== event.pointerId) return;
    const now = performance.now();
    const dx = event.clientX - m.lastX;
    if (Math.abs(event.clientX - m.startX) > 6) {
      m.moved = true;
    }
    m.offset = modulo(m.offset + dx, total);
    m.velocity = clamp(
      0.35 * m.velocity + (0.65 * dx) / (Math.max(8, now - m.time) / 1000),
      -2200,
      2200
    );
    m.lastX = event.clientX;
    m.time = now;
    drawRef.current();
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const m = motionRef.current;
    if (m.pointer !== event.pointerId) return;

    const wasClick = event.type === "pointerup" && !m.moved;

    if (event.type !== "pointerup" || performance.now() - m.time > 100 || reduced) {
      m.velocity = 0;
    }
    m.pointer = -1;
    m.resume = performance.now() + 1100;
    setDragging(false);

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (wasClick && onItemClick && rootRef.current) {
      const rect = rootRef.current.getBoundingClientRect();
      const clickX = Math.floor(
        clamp(event.clientX - rect.left, 0, size.width - 1)
      );
      const projIdx = clickX * 4;
      const source = modulo(projection[projIdx] - m.offset, total);
      const slideIdx = Math.floor(source / pitch);
      const localX = source - slideIdx * pitch;
      if (localX < w && slideIdx >= 0 && slideIdx < items.length) {
        onItemClick(items[slideIdx], slideIdx);
      }
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      motionRef.current.offset = modulo(
        motionRef.current.offset + (event.key === "ArrowLeft" ? pitch : -pitch),
        total
      );
      motionRef.current.velocity = 0;
      motionRef.current.resume = performance.now() + 1800;
      drawRef.current();
    } else if (event.key === " ") {
      event.preventDefault();
      setPaused((prev) => !prev);
    }
  };

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="SAHITYAM Curved Gallery Carousel"
      aria-describedby={instructionsId}
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onLostPointerCapture={handlePointerUp}
      onKeyDown={handleKeyDown}
      onFocus={(event) => {
        const visible = event.currentTarget.matches(":focus-visible");
        motionRef.current.keyboard = visible;
        if (visible) motionRef.current.velocity = 0;
        setFocusVisible(visible);
      }}
      onBlur={() => {
        motionRef.current.keyboard = false;
        setFocusVisible(false);
      }}
      className={`relative w-full overflow-hidden select-none ${className}`}
      style={{
        height,
        touchAction: "pan-y",
        cursor: dragging ? "grabbing" : "grab",
        outline: focusVisible ? "2px solid #24112E" : "none",
        outlineOffset: -4,
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="block w-full h-full pointer-events-none"
      />
      <ul className="sr-only">
        {items.map((slide, i) => (
          <li key={slide.id ?? i}>
            {slide.title}
            {slide.alt ? `. ${slide.alt}` : ""}
          </li>
        ))}
      </ul>
      <p id={instructionsId} className="sr-only">
        Drag left or right to explore. Click any photo to open it full screen.
        Use left and right arrow keys when focused. Space pauses or resumes
        automatic motion.
      </p>
    </div>
  );
}
