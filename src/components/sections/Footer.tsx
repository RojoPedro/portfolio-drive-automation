"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

type Column = {
  label: string;
  title: string;
  items: { label: string; href?: string }[];
};

const COLUMNS: Column[] = [
  {
    label: "Esperienze",
    title: "Dove sono passato.",
    items: [
      { label: "Farmerbit — Full Stack" },
      { label: "HFarm — Frontend" },
      { label: "Bigrock School - Teacher" },
    ],
  },
  {
    label: "Servizi",
    title: "Cosa costruisco.",
    items: [
      { label: "Siti portfolio interattivi" },
      { label: "Web app full-stack" },
      { label: "Automazioni & integrazioni" },
    ],
  },
  {
    label: "Contatti",
    title: "Parliamone.",
    items: [
      { label: "bkpedroxrojo@gmail.com", href: "mailto:bkpedroxrojo@gmail.com" },
      { label: "LinkedIn", href: "#" },
      { label: "GitHub", href: "https://github.com/RojoPedro", },
    ],
  },
];

export default function Footer() {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <footer
      className="relative w-full border-t border-white/5 bg-bg px-6 py-24 sm:px-12 lg:px-20"
      onMouseLeave={() => setHovered(null)}
    >
      <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-3">
        {COLUMNS.map((col, i) => {
          const isActive = hovered === i;
          const isDimmed = hovered !== null && !isActive;
          return (
            <div
              key={col.label}
              onMouseEnter={() => setHovered(i)}
              className={cn(
                "group relative rounded-2xl border border-transparent p-6 transition-all duration-500 ease-out",
                isActive &&
                  "scale-[1.02] border-white/10 bg-white/[0.02] shadow-[0_0_60px_-20px_rgba(255,255,255,0.15)]",
                isDimmed && "scale-[0.98] opacity-40 blur-[1.5px]",
              )}
            >
              <p
                className={cn(
                  "text-xs uppercase tracking-[0.3em] transition-colors",
                  isActive ? "text-fg" : "text-fg-dim",
                )}
              >
                {col.label}
              </p>
              <h3
                className={cn(
                  "mt-4 text-3xl font-bold transition-colors sm:text-4xl",
                  isActive ? "text-fg" : "text-fg-muted",
                )}
              >
                {col.title}
              </h3>
              <ul className="mt-6 space-y-2 text-sm text-fg-muted">
                {col.items.map((item) => (
                  <li key={item.label}>
                    {item.href ? (
                      <a
                        href={item.href}
                        className="transition-colors hover:text-fg"
                      >
                        {item.label}
                      </a>
                    ) : (
                      item.label
                    )}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <p className="mx-auto mt-20 max-w-7xl text-xs text-fg-dim">
        © {new Date().getFullYear()} Pedro — Built with Next.js, Tailwind &
        Framer Motion.
      </p>
    </footer>
  );
}
