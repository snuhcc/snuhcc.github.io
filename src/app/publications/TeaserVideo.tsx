"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type Props = {
  src: string;
  poster: string | null;
  alt: string;
  /** True while the card is hovered / focused, or centred on screen on touch devices. */
  active: boolean;
};

/**
 * Muted teaser clip that rests on its title-card poster and plays from the
 * start while `active`. The clip is only downloaded on the first activation
 * (`preload="none"`), so the publications list stays light.
 */
export default function TeaserVideo({ src, poster, alt, active }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (active) {
      video.currentTime = 0;
      video.play().catch(() => {
        // Autoplay can be refused (e.g. data saver); the poster stays visible.
      });
      return;
    }
    video.pause();
  }, [active]);

  // Hide the clip the moment the card is left, without waiting for "pause".
  const showClip = active && playing;

  // Drive the progress bar from rAF so it moves smoothly without re-rendering.
  useEffect(() => {
    if (!showClip) return;
    let frame = 0;
    const tick = () => {
      const video = videoRef.current;
      const bar = barRef.current;
      if (video && bar && video.duration) {
        bar.style.transform = `scaleX(${video.currentTime / video.duration})`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [showClip]);

  return (
    <div className="relative aspect-video overflow-hidden rounded-xl border border-slate-300 bg-slate-100">
      <video
        ref={videoRef}
        src={`${BASE_PATH}${src}`}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="absolute inset-0 h-full w-full object-cover"
      />
      {poster && (
        <Image
          src={poster}
          alt={alt}
          fill
          sizes="(min-width: 640px) 220px, 280px"
          className={`object-cover transition-opacity duration-300 ${showClip ? "opacity-0" : "opacity-100"}`}
        />
      )}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-slate-900/70 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-white backdrop-blur-sm transition-opacity duration-300 ${
          showClip ? "opacity-0" : "opacity-100"
        }`}
        style={{ fontFamily: "var(--font-mono)" }}
      >
        <svg viewBox="0 0 10 10" className="h-2 w-2 fill-current">
          <path d="M2 1l7 4-7 4z" />
        </svg>
        Video
      </span>
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 bottom-0 h-[3px] bg-slate-900/15 transition-opacity duration-300 ${
          showClip ? "opacity-100" : "opacity-0"
        }`}
      >
        <div ref={barRef} className="h-full origin-left scale-x-0 bg-[#0B3D91]" />
      </div>
    </div>
  );
}
