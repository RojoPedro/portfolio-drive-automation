"use client";

import { useState } from "react";
import VideoLoop from "@/components/ui/VideoLoop";
import ProjectSideTab from "@/components/ProjectSideTab";
import { cn } from "@/lib/cn";
import type { Project } from "@/types/project";

type Props = { projects: Project[] };

type Direction = "up" | "down";

function chunkIntoColumns(items: Project[], columns: number) {
  const cols: Project[][] = Array.from({ length: columns }, () => []);
  items.forEach((item, i) => cols[i % columns].push(item));
  return cols;
}

type CardProps = {
  project: Project;
  isHovered: boolean;
  isDimmed: boolean;
  onEnter: () => void;
  onLeave: () => void;
  onClick: () => void;
};

function Card({
  project,
  isHovered,
  isDimmed,
  onEnter,
  onLeave,
  onClick,
}: CardProps) {
  return (
    <button
      type="button"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onClick={onClick}
      className={cn(
        "group block w-full cursor-pointer text-left transition-all duration-500 ease-out",
        isDimmed && "opacity-25 blur-[2px]",
      )}
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-bg-soft">
        <VideoLoop src={project.video_loop} poster={project.cover} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
      </div>
      <p
        className={cn(
          "mt-3 whitespace-nowrap text-sm font-medium text-fg transition-all duration-500 sm:text-base",
          isHovered && "translate-x-1 text-fg",
        )}
      >
        {project.titolo}
      </p>
    </button>
  );
}

type ColumnProps = {
  items: Project[];
  direction: Direction;
  isPaused: boolean;
  hoveredId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (project: Project) => void;
};

function Column({
  items,
  direction,
  isPaused,
  hoveredId,
  onHover,
  onSelect,
}: ColumnProps) {
  const doubled = [...items, ...items];

  return (
    <div className="relative flex-1 overflow-y-clip">
      <div
        className={cn(
          "flex flex-col gap-6",
          direction === "up" ? "animate-scroll-up" : "animate-scroll-down",
        )}
        style={{ animationPlayState: isPaused ? "paused" : "running" }}
      >
        {doubled.map((p, i) => (
          <Card
            key={`${p.id}-${i}`}
            project={p}
            isHovered={hoveredId === `${p.id}-${i}`}
            isDimmed={hoveredId !== null && hoveredId !== `${p.id}-${i}`}
            onEnter={() => onHover(`${p.id}-${i}`)}
            onLeave={() => onHover(null)}
            onClick={() => onSelect(p)}
          />
        ))}
      </div>
    </div>
  );
}

export default function VerticalCarousel({ projects }: Props) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Project | null>(null);

  const cols = chunkIntoColumns(projects, 3);
  const isPaused = hoveredId !== null;

  return (
    <section className="relative w-full bg-bg py-32">
      <div className="mb-16 px-6 sm:px-12 lg:px-20">
        <p className="text-xs uppercase tracking-[0.4em] text-fg-dim">
          All Projects
        </p>
        <h2 className="mt-4 max-w-2xl text-4xl font-bold leading-tight text-fg sm:text-5xl">
          Esplora il catalogo. Passa sopra per fermare lo scorrimento, clicca
          per i dettagli.
        </h2>
      </div>

      <div className="relative h-[100svh] w-full mask-fade-y">
        <div className="flex h-full gap-4 px-6 sm:gap-6 sm:px-12 lg:px-20">
          <Column
            items={cols[0]}
            direction="down"
            isPaused={isPaused}
            hoveredId={hoveredId}
            onHover={setHoveredId}
            onSelect={setSelected}
          />
          <Column
            items={cols[1]}
            direction="up"
            isPaused={isPaused}
            hoveredId={hoveredId}
            onHover={setHoveredId}
            onSelect={setSelected}
          />
          <Column
            items={cols[2]}
            direction="down"
            isPaused={isPaused}
            hoveredId={hoveredId}
            onHover={setHoveredId}
            onSelect={setSelected}
          />
        </div>
      </div>

      <ProjectSideTab project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
