import { useLocale } from "next-intl";
import Image from "next/image";
import type { MovieSummary } from "@/entities/movie/model/types";
import { MovieMeta } from "@/entities/movie/ui/movieMeta/MovieMeta";
import { Link } from "@/shared/i18n/navigation";
import { FilmIcon } from "@/shared/icons";
import { formatPrice } from "@/shared/lib/formatPrice";
import styles from "./MovieCard.module.scss";

// How wide a card is in a slider, see --items in Slider.module.scss.
const PICTURE_SIZES =
  "(min-width: 1800px) 16vw, (min-width: 1200px) 20vw, (min-width: 900px) 25vw, (min-width: 600px) 33vw, 75vw";

export function MovieCard({ movie }: { movie: MovieSummary }) {
  const locale = useLocale();
  const imageUrl = movie.backdropUrl ?? movie.posterUrl;

  return (
    <article className={styles.card}>
      <div className={styles.frame}>
        {imageUrl ? (
          // The title is right below, so the pictures need no text.
          <Image src={imageUrl} alt="" fill sizes={PICTURE_SIZES} />
        ) : (
          <div className={styles.placeholder}>
            <FilmIcon />
          </div>
        )}
        {imageUrl && movie.logoUrl && (
          <div className={styles.shade}>
            <div className={styles.logo}>
              <Image src={movie.logoUrl} alt="" fill sizes="240px" />
            </div>
          </div>
        )}
      </div>
      <h3 className={styles.title}>
        {/* The home page has 150 cards: loading them all ahead is too much. */}
        <Link
          href={`/movie/${movie.slug}`}
          prefetch={false}
          className={styles.link}
        >
          {movie.title}
        </Link>
      </h3>
      <MovieMeta year={movie.year} rating={movie.rating} />
      <p className={styles.price}>{formatPrice(locale, movie.price)}</p>
    </article>
  );
}
