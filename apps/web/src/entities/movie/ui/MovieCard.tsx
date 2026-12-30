import { useFormatter, useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import type { MovieSummary } from "@/entities/movie/model/types";
import { formatPrice } from "@/shared/lib/formatPrice";
import styles from "./MovieCard.module.scss";

export function MovieCard({ movie }: { movie: MovieSummary }) {
  const t = useTranslations("Movie");
  const locale = useLocale();
  const format = useFormatter();
  const imageUrl = movie.backdropUrl ?? movie.posterUrl;

  return (
    <article className={styles.card}>
      <div className={styles.frame}>
        {imageUrl ? (
          // The title is right below, so the picture needs no text.
          <Image src={imageUrl} alt="" fill sizes="280px" />
        ) : (
          <svg
            className={styles.placeholder}
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M7 4v16M17 4v16M3 8h4M3 12h18M3 16h4M17 8h4M17 16h4" />
          </svg>
        )}
      </div>
      <h3 className={styles.title}>{movie.title}</h3>
      <p className={styles.meta}>
        {movie.year !== null && <span>{movie.year}</span>}
        {movie.rating !== null && (
          <span>
            {t("rating", {
              value: format.number(movie.rating, {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              }),
            })}
          </span>
        )}
      </p>
      <p className={styles.price}>{formatPrice(locale, movie.price)}</p>
    </article>
  );
}
