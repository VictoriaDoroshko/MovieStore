import { useLocale } from "next-intl";
import Image from "next/image";
import { MovieMeta, type MovieDetails } from "@/entities/movie";
import { formatPrice } from "@/shared/lib/formatPrice";
import styles from "./MovieInfo.module.scss";

export function MovieInfo({ movie }: { movie: MovieDetails }) {
  const locale = useLocale();

  return (
    <section className={styles.root}>
      {movie.backdropUrl && (
        <Image
          className={styles.picture}
          src={movie.backdropUrl}
          alt=""
          fill
          // Below 712px the picture is wider than the screen and is cropped.
          sizes="(min-width: 712px) 100vw, 712px"
          loading="eager"
          fetchPriority="high"
        />
      )}
      <div className={styles.content}>
        <h1 className={styles.title}>{movie.title}</h1>
        <MovieMeta
          year={movie.year}
          runtime={movie.runtime}
          rating={movie.rating}
        />
        {movie.genres.length > 0 && (
          <p className={styles.genres}>
            {movie.genres.map(({ name }) => name).join(", ")}
          </p>
        )}
        {movie.overview && <p className={styles.overview}>{movie.overview}</p>}
        <p className={styles.price}>{formatPrice(locale, movie.price)}</p>
      </div>
    </section>
  );
}
