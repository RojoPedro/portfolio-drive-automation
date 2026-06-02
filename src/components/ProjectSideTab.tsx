"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import VideoLoop from "@/components/ui/VideoLoop";
import type { Project } from "@/types/project";

type Props = {
  project: Project | null;
  onClose: () => void;
};

export default function ProjectSideTab({ project, onClose }: Props) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
          />
          <motion.aside
            key="tab"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-y-0 right-0 z-50 flex h-full w-[90vw] flex-col bg-bg-soft sm:w-[85vw]"
          >
            <div className="relative h-[50vh] w-full overflow-hidden">
              <VideoLoop src={project.video_loop} poster={project.cover} />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-bg-soft/30 to-bg-soft" />
              <div className="absolute bottom-0 left-0 p-8 sm:p-12">
                <p className="text-xs uppercase tracking-[0.3em] text-fg-muted">
                  Project
                </p>
                <h2
                  className="mt-3 font-black uppercase leading-[0.9] tracking-tight text-fg"
                  style={{ fontSize: "clamp(2.5rem, 6vw, 5rem)" }}
                >
                  {project.titolo}
                </h2>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-8 overflow-y-auto px-8 py-12 sm:px-12">
              <p className="max-w-2xl text-base leading-relaxed text-fg-muted sm:text-lg">
                {project.descrizione_dettagliata}
              </p>

              {project.link_prova && (
                <a
                  href={project.link_prova}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-fit items-center gap-3 rounded-full bg-fg px-8 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-bg transition-transform hover:scale-105"
                >
                  Prova
                  <span aria-hidden>→</span>
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Chiudi"
              className="absolute bottom-6 left-6 flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-black/40 text-fg backdrop-blur transition-colors hover:bg-white/10"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M19 12H5" />
                <path d="m12 19-7-7 7-7" />
              </svg>
            </button>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
