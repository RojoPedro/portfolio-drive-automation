"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

type Props = {
  src: string;
  className?: string;
  poster?: string;
  pauseWhenOffscreen?: boolean;
};

export default function VideoLoop({
  src,
  className,
  poster,
  pauseWhenOffscreen = true,
}: Props) {
  const ref = useRef<HTMLVideoElement | null>(null);
  const [ready, setReady] = useState(false);

  // Reset the crossfade whenever the source changes (e.g. Hero re-rolls tiles).
  useEffect(() => {
    setReady(false);
  }, [src]);

  useEffect(() => {
    if (!pauseWhenOffscreen) return;
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.play().catch(() => {});
          } else {
            el.pause();
          }
        }
      },
      { rootMargin: "200px", threshold: 0.01 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [pauseWhenOffscreen]);

  return (
    <div className="relative h-full w-full">
      {poster && (
        <img
          src={poster}
          alt=""
          aria-hidden
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out",
            ready ? "opacity-0" : "opacity-100",
            className,
          )}
        />
      )}
      <video
        ref={ref}
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        onLoadedData={() => setReady(true)}
        className={cn(
          "absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out",
          ready ? "opacity-100" : "opacity-0",
          className,
        )}
      />
    </div>
  );
}
