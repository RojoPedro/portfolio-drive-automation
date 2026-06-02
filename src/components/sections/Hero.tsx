"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "framer-motion";
import VideoLoop from "@/components/ui/VideoLoop";
import type { Project } from "@/types/project";

type Props = { projects: Project[] };

const SPRING = { damping: 24, stiffness: 90, mass: 0.7 };
const FAR_OFF = -2000;

// --- Random tile grid (Google-Flow inspired) ---------------------------------
// Each row is split into 60 fine-grained units. Tiles are drawn from three
// size buckets, each with a base span and a per-tile jitter so identical
// "size" tiles never share the exact same width — that's what kills the
// "preset grid" feel.
const ROW_COUNT = 4;
const ROW_UNITS = 60;

type SizeKey = "small" | "medium" | "large";

const SIZE_DEFS: Record<SizeKey, { base: number; jitter: number; min: number }> = {
  small: { base: 8, jitter: 3, min: 5 },
  medium: { base: 14, jitter: 4, min: 9 },
  large: { base: 22, jitter: 5, min: 16 },
};
const SIZE_KEYS: SizeKey[] = ["small", "medium", "large"];
const SIZE_WEIGHTS: Record<SizeKey, number> = { small: 0.45, medium: 0.4, large: 0.15 };

// Seeded PRNG so server and client render identical layouts (no hydration mismatch).
function mulberry32(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickSize(rng: () => number, maxSpan: number): SizeKey {
  const fits = SIZE_KEYS.filter((k) => SIZE_DEFS[k].min <= maxSpan);
  if (fits.length === 0) return "small";
  const total = fits.reduce((sum, k) => sum + SIZE_WEIGHTS[k], 0);
  let r = rng() * total;
  for (const k of fits) {
    r -= SIZE_WEIGHTS[k];
    if (r <= 0) return k;
  }
  return fits[fits.length - 1];
}

function computeSpan(rng: () => number, key: SizeKey, maxSpan: number) {
  const def = SIZE_DEFS[key];
  const offset = Math.round((rng() * 2 - 1) * def.jitter);
  return Math.max(def.min, Math.min(maxSpan, def.base + offset));
}

type Tile = { span: number; size: SizeKey; projectIdx: number };

function buildRows(seed: number, projectCount: number): Tile[][] {
  const rng = mulberry32(seed);
  // Shuffle a project pool once per row so we don't pick the same id twice
  // before we've cycled through every project. With ~5 tiles/row × 4 rows = ~20
  // tiles and 10 projects, each project should show up ~2x but never adjacent.
  const makePool = () => {
    const idx = Array.from({ length: projectCount }, (_, i) => i);
    // Fisher-Yates shuffle with the seeded RNG
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    return idx;
  };

  const rows: Tile[][] = [];
  let pool: number[] = [];
  let poolCursor = 0;
  const nextProjectIdx = () => {
    if (poolCursor >= pool.length) {
      pool = makePool();
      poolCursor = 0;
    }
    return pool[poolCursor++];
  };

  for (let r = 0; r < ROW_COUNT; r++) {
    const tiles: Tile[] = [];
    let used = 0;
    while (used < ROW_UNITS) {
      const remaining = ROW_UNITS - used;
      if (remaining < SIZE_DEFS.small.min) {
        // Absorb the tail into the last tile so the row closes exactly.
        if (tiles.length) tiles[tiles.length - 1].span += remaining;
        used += remaining;
        break;
      }
      const size = pickSize(rng, remaining);
      const span = computeSpan(rng, size, remaining);
      tiles.push({ span, size, projectIdx: nextProjectIdx() });
      used += span;
    }
    rows.push(tiles);
  }
  return rows;
}

// Deterministic seed used for the very first paint (SSR + pre-hydration).
// After mount we re-roll with a fresh seed so each reload gets a new layout.
const INITIAL_SEED = 0xc0ffee;

export default function Hero({ projects }: Props) {
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const hasEnteredRef = useRef(false);

  const [tileRows, setTileRows] = useState<Tile[][]>(() =>
    buildRows(INITIAL_SEED, projects.length),
  );
  useEffect(() => {
    setTileRows(
      buildRows((Math.random() * 0xffffffff) >>> 0, projects.length),
    );
  }, [projects.length]);

  const mx = useMotionValue(FAR_OFF);
  const my = useMotionValue(FAR_OFF);
  const sx = useSpring(mx, SPRING);
  const sy = useSpring(my, SPRING);

  const maskImage = useMotionTemplate`radial-gradient(circle 280px at ${sx}px ${sy}px, transparent 0%, transparent 22%, rgba(0,0,0,0.4) 55%, black 85%)`;

  const setRel = (clientX: number, clientY: number, jump = false) => {
    const el = titleRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    if (jump) {
      sx.jump(x);
      sy.jump(y);
    }
    mx.set(x);
    my.set(y);
  };

  const handleEnter = (e: MouseEvent<HTMLElement>) => {
    setRel(e.clientX, e.clientY, !hasEnteredRef.current);
    hasEnteredRef.current = true;
  };
  const handleMove = (e: MouseEvent<HTMLElement>) =>
    setRel(e.clientX, e.clientY);
  const handleLeave = () => {
    mx.set(FAR_OFF);
    my.set(FAR_OFF);
  };

  const titleFontSize = "clamp(6rem, 18vw, 22rem)";

  return (
    <section
      onMouseEnter={handleEnter}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="relative isolate flex h-[100svh] w-full items-center justify-center overflow-hidden"
    >
      <div className="absolute inset-0">
        <div className="grid h-full w-full grid-rows-4 gap-4 px-10">
          {tileRows.map((row, ri) => (
            <div
              key={ri}
              className="grid grid-cols-[repeat(60,minmax(0,1fr))] gap-4"
            >
              {row.map((tile, ti) => {
                const project = projects[tile.projectIdx % projects.length];
                return (
                  <motion.div
                    key={ti}
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      duration: 0.7,
                      delay: Math.min((ri * 6 + ti) * 0.045, 0.9),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="relative overflow-hidden rounded-3xl bg-bg-soft"
                    style={{ gridColumn: `span ${tile.span}` }}
                  >
                    <VideoLoop
                      src={project.video_loop}
                      poster={project.cover}
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/40" />
                  </motion.div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_70%_at_center,_rgba(0,0,0,0.6)_0%,_rgba(0,0,0,0.3)_55%,_transparent_100%)]" />

      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <div className="relative">
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0 select-none font-bold uppercase leading-[0.95] tracking-tight text-fg/85"
            style={{
              fontSize: titleFontSize,
              filter: "blur(28px)",
            }}
          >
            Pedro
          </motion.span>
          <motion.h1
            ref={titleRef}
            className="relative select-none font-bold uppercase leading-[0.95] tracking-tight text-fg"
            style={{
              fontSize: titleFontSize,
              maskImage,
              WebkitMaskImage: maskImage,
            }}
          >
            Pedro
          </motion.h1>
        </div>
        <p className="mt-8 max-w-xl text-medium text-fg-muted sm:text-lg">
          Creative engineer che disegna interfacce vive e prodotti web dove il
          design incontra l&rsquo;animazione.
        </p>
      </div>

      <div className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 text-xs uppercase tracking-[0.3em] text-fg-muted">
        Scroll
      </div>
    </section>
  );
}
