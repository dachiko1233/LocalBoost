"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Props = {
  src: string;
  poster: string;
  label: string;
  playLabel: string;
  pauseLabel: string;
  seekLabel: string;
};

/**
 * Silent, looping promo shown as a café pavement sign: the picture stays uncovered and the controls
 * sit on the sign's bottom rail. The poster paints first and the file is only fetched once the video
 * is on screen; it pauses off screen, and never starts by itself when the visitor prefers reduced
 * motion.
 */
export function HeroVideo({ src, poster, label, playLabel, pauseLabel, seekLabel }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const seekRef = useRef<HTMLInputElement>(null);
  const stoppedByVisitor = useRef(false);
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
      { threshold: 0.25 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  // Move the progress line every frame while playing, without re-rendering React.
  useEffect(() => {
    if (!playing) return;
    let frame = requestAnimationFrame(function tick() {
      showProgress();
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  function showProgress() {
    const video = ref.current;
    const seek = seekRef.current;
    if (!video || !seek || !video.duration) return;
    const percent = (video.currentTime / video.duration) * 100;
    seek.value = String(percent);
    seek.style.setProperty("--progress", `${percent}%`);
  }

  function seekTo(percent: number) {
    const video = ref.current;
    if (!video) return;
    seekRef.current?.style.setProperty("--progress", `${percent}%`);
    // Nothing is loaded until the first play (preload="none"), so there is no position to move to.
    if (video.duration) video.currentTime = (percent / 100) * video.duration;
  }

  function toggle() {
    const video = ref.current;
    if (!video) return;
    stoppedByVisitor.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  return (
    <div className="relative">
      {/* Back board and legs of the folding sign, and its shadow on the pavement. */}
      <div aria-hidden="true">
        <div className="absolute inset-x-0 -bottom-9 h-5 rounded-[50%] bg-ink/20 blur-md" />
        <div className="absolute inset-x-3 top-2 -bottom-4 origin-top -rotate-3 rounded-[18px] bg-wheat" />
        <div className="absolute -bottom-7 left-5 h-12 w-3.5 rounded-b-[4px] bg-ink-deep" />
        <div className="absolute right-5 -bottom-7 h-12 w-3.5 rounded-b-[4px] bg-ink-deep" />
      </div>

      <div className="relative rounded-[22px] bg-forest px-3 shadow-[inset_0_2px_0_rgb(255_255_255/0.14)]">
        {/* Top rail with the carrying slot */}
        <div aria-hidden="true" className="grid h-8 place-items-center">
          <span className="h-2.5 w-16 rounded-full bg-ink-deep/60" />
        </div>

        <video
          ref={ref}
          className="block aspect-[9/16] w-full cursor-pointer rounded-[10px] bg-forest object-cover"
          src={src}
          poster={poster}
          width={1080}
          height={1920}
          aria-label={label}
          muted
          loop
          playsInline
          preload="none"
          onClick={toggle}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onSeeked={showProgress}
        />

        <div className="flex h-15 items-center gap-3 pr-2">
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? pauseLabel : playLabel}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-wheat text-ink-deep transition-colors hover:bg-white focus-visible:outline-white"
          >
            {playing ? (
              <Pause className="size-5 fill-current" strokeWidth={1} aria-hidden />
            ) : (
              <Play className="ml-0.5 size-5 fill-current" strokeWidth={1} aria-hidden />
            )}
          </button>
          <input
            ref={seekRef}
            type="range"
            min={0}
            max={100}
            step="any"
            defaultValue={0}
            aria-label={seekLabel}
            onChange={(event) => seekTo(Number(event.target.value))}
            className="video-seek focus-visible:outline-white"
          />
        </div>
      </div>
    </div>
  );
}
