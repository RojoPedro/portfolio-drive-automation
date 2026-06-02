"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import MediaAsset from "@/components/ui/MediaAsset";
import { cn } from "@/lib/cn";
import type { Project } from "@/types/project";

type Props = { topProjects: Project[] };

const COVER_POSITIONS = [
  { top: "15%", right: "10%" },
  { top: "38%", left: "8%" },
  { top: "62%", right: "10%" },
];

export default function BestStuff({ topProjects }: Props) {
  const sorted = [...topProjects].sort(
    (a, b) => a.titolo.length - b.titolo.length,
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const active = sorted.find((p) => p.id === hoveredId) ?? null;
  const activeIdx = active
    ? sorted.findIndex((p) => p.id === active.id)
    : -1;

  // Card → always the static cover image (fall back to a video frame only if a
  // project has no cover at all). Backdrop → prefer a video, fall back to the
  // cover image. MediaAsset renders <img> or <video> based on the extension,
  // so the blurred backdrop works whether the source is a clip or a still.
  const coverSrc = active?.cover ?? active?.video_loop ?? "";
  const backdropSrc =
    active?.video_landscape ??
    active?.video_square ??
    active?.video_portrait ??
    active?.video_loop ??
    active?.cover ??
    "";

  return (
    <section className="relative isolate w-full overflow-hidden bg-bg px-6 py-32 sm:py-48">
      <AnimatePresence>
        {active && (
          <motion.div
            key={`bg-${active.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div
              className="absolute left-1/2 top-1/2 h-[140%] w-[140%] -translate-x-1/2 -translate-y-1/2"
              style={{ filter: "blur(60px) saturate(1.7) brightness(1.25)" }}
            >
              <MediaAsset
                key={active.id}
                src={backdropSrc}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-b from-bg via-transparent to-bg" />
          </motion.div>
        )}
      </AnimatePresence>

      <p className="relative mb-16 text-xs uppercase tracking-[0.4em] text-fg-dim sm:mb-24">
        Best Stuff
      </p>

      <div className="relative mx-auto max-w-[1600px]">
        <ul className="flex flex-col items-center gap-2 text-center sm:gap-4">
          {sorted.map((p) => {
            const isActive = hoveredId === p.id;
            const isDimmed = hoveredId !== null && !isActive;
            return (
              <li key={p.id} className="select-none">
                <h2
                  className="leading-[0.95] tracking-tight"
                  style={{ fontSize: "clamp(3rem, 9vw, 11rem)" }}
                >
                  <span
                    onMouseEnter={() => setHoveredId(p.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    className={cn(
                      "inline-block cursor-pointer font-semibold transition-all duration-500 ease-out",
                      isActive && "text-fg",
                      !isActive && !isDimmed && "text-fg-muted",
                      isDimmed && "text-fg-muted/30 blur-[2px]",
                    )}
                  >
                    {p.titolo}
                  </span>
                </h2>
              </li>
            );
          })}
        </ul>
      </div>

      <AnimatePresence>
        {active && activeIdx >= 0 && (
          <motion.div
            key={`cover-${active.id}`}
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute z-10 h-44 w-72 overflow-hidden rounded-2xl shadow-[0_0_80px_-15px_rgba(255,255,255,0.4)] sm:h-56 sm:w-96"
            style={COVER_POSITIONS[activeIdx]}
          >
            <MediaAsset
              src={coverSrc}
              className="h-full w-full object-cover"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
