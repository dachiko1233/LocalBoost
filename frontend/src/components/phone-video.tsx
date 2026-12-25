"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Props = { src: string; poster: string; label: string; playLabel: string; pauseLabel: string };

/**
 * Silent, looping phone recording, cut to the phone's own edges. The poster is its final chat; the file is only fetched
 * once it is on screen, and it never starts by itself when the visitor prefers reduced motion.
 */
export function PhoneVideo({ src, poster, label, playLabel, pauseLabel }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const stoppedByVisitor = useRef(false);
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stoppedByVisitor.current = true;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) video.pause();
        // Autoplay can be refused (e.g. battery saver): the poster and play button stay.
        else if (!stoppedByVisitor.current) video.play().catch(() => {});
      },
      { threshold: 0.4 },
    );
    // This section is at the bottom of long pages, so the poster also waits until it is close.
    const posterObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setNear(true);
        posterObserver.disconnect();
      },
      { rootMargin: "800px" },
    );
    observer.observe(video);
    posterObserver.observe(video);
    return () => {
      observer.disconnect();
      posterObserver.disconnect();
    };
  }, []);

  function toggle() {
    const video = ref.current;
    if (!video) return;
    stoppedByVisitor.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  return (
    <div className="relative">
      <video
        ref={ref}
        className="block aspect-[360/647] w-full rounded-[14%/7.8%] bg-ink-deep object-cover shadow-[0_30px_50px_-28px_rgb(28_26_23/0.55)]"
        src={src}
        poster={near ? poster : undefined}
        width={720}
        height={1294}
        aria-label={label}
        muted
        loop
        playsInline
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      {/* Hangs off the corner so it never covers the phone's send button. */}
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? pauseLabel : playLabel}
        className="absolute -right-5 -bottom-5 grid size-11 cursor-pointer place-items-center rounded-full border-4 border-wheat bg-ink-deep text-white transition-colors hover:bg-forest"
      >
        {playing ? (
          <Pause className="size-4 fill-current" strokeWidth={1} aria-hidden />
        ) : (
          <Play className="ml-0.5 size-4 fill-current" strokeWidth={1} aria-hidden />
        )}
      </button>
    </div>
  );
}
