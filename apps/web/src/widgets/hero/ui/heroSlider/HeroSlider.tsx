"use client";

import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { MovieMeta, type MovieSummary } from "@/entities/movie";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { Link } from "@/shared/i18n/navigation";
import { ArrowIcon, PauseIcon, PlayIcon } from "@/shared/icons";
import { formatPrice } from "@/shared/lib/formatPrice";
import styles from "./HeroSlider.module.scss";

const SLIDE_MS = 7000;
const MIN_SWIPE_PX = 40;

interface HeroSliderProps {
  slides: (MovieSummary & { backdropUrl: string })[];
}

export function HeroSlider({ slides }: HeroSliderProps) {
  const t = useTranslations("Hero");
  const locale = useLocale();
  const [current, setCurrent] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  // A slide that changes would take the focus away from its link.
  const [isLinkFocused, setIsLinkFocused] = useState(false);
  // null until the visitor uses the button: then their choice wins.
  const [choice, setChoice] = useState<boolean | null>(null);
  const isMotionReduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const touchStartX = useRef<number | null>(null);

  const isPlaying = choice ?? !isMotionReduced;
  const hasControls = slides.length > 1;

  const move = (direction: 1 | -1) =>
    setCurrent((index) => (index + direction + slides.length) % slides.length);

  useEffect(() => {
    if (!isPlaying || isHovered || isLinkFocused || !hasControls) return;
    // Depends on `current`, so every slide gets its full time.
    const timer = setTimeout(
      () => setCurrent((current + 1) % slides.length),
      SLIDE_MS,
    );
    return () => clearTimeout(timer);
  }, [
    current,
    isPlaying,
    isHovered,
    isLinkFocused,
    hasControls,
    slides.length,
  ]);

  return (
    <section
      className={styles.root}
      aria-label={t("label")}
      onPointerEnter={(event) => setIsHovered(event.pointerType === "mouse")}
      onPointerLeave={() => setIsHovered(false)}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        const endX = event.changedTouches[0]?.clientX;
        if (touchStartX.current === null || endX === undefined) return;
        const distance = endX - touchStartX.current;
        touchStartX.current = null;
        if (hasControls && Math.abs(distance) >= MIN_SWIPE_PX) {
          move(distance < 0 ? 1 : -1);
        }
      }}
    >
      <ul
        className={styles.slides}
        aria-live={isPlaying ? "off" : "polite"}
        onFocus={() => setIsLinkFocused(true)}
        onBlur={() => setIsLinkFocused(false)}
      >
        {slides.map((movie, index) => (
          <li
            key={movie.id}
            className={styles.slide}
            data-current={index === current}
            inert={index !== current}
          >
            <Image
              className={styles.picture}
              src={movie.backdropUrl}
              alt=""
              fill
              // Below 712px the picture is wider than the screen and is cropped.
              sizes="(min-width: 712px) 100vw, 712px"
              // The hidden slides are on the screen too, so "lazy" has no effect.
              loading="eager"
              fetchPriority={index === 0 ? "high" : "low"}
            />
            <div className={styles.content}>
              <h2 className={styles.title}>
                {movie.logoUrl ? (
                  <Image
                    src={movie.logoUrl}
                    alt={movie.title}
                    fill
                    sizes="440px"
                    loading="eager"
                    fetchPriority={index === 0 ? "high" : "low"}
                  />
                ) : (
                  movie.title
                )}
              </h2>
              <MovieMeta year={movie.year} rating={movie.rating} />
              <p className={styles.price}>{formatPrice(locale, movie.price)}</p>
              <Link
                href={`/movie/${movie.slug}`}
                className={`button button--primary ${styles.details}`}
              >
                {t("details")}
              </Link>
            </div>
          </li>
        ))}
      </ul>

      {hasControls && (
        <>
          <button
            type="button"
            className={`${styles.arrow} ${styles.previous}`}
            aria-label={t("previous")}
            onClick={() => move(-1)}
          >
            <ArrowIcon direction={-1} />
          </button>
          <button
            type="button"
            className={`${styles.arrow} ${styles.next}`}
            aria-label={t("next")}
            onClick={() => move(1)}
          >
            <ArrowIcon direction={1} />
          </button>
          <div className={styles.controls}>
            <button
              type="button"
              className={`${styles.control} ${styles.toggle}`}
              // Also the text of the tooltip, see .toggle in the styles.
              aria-label={t(isPlaying ? "pause" : "play")}
              onClick={() => setChoice(!isPlaying)}
            >
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </button>
            {slides.map((movie, index) => (
              <button
                key={movie.id}
                type="button"
                className={`${styles.control} ${styles.dot}`}
                aria-label={t("show", { title: movie.title })}
                aria-current={index === current}
                onClick={() => setCurrent(index)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
