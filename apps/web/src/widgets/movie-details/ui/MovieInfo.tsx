import { Button } from "@repo/ui/Button";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { MovieMeta, type MovieDetails } from "@/entities/movie";
import { formatPrice } from "@/shared/lib/formatPrice";
import styles from "./MovieInfo.module.scss";

export function MovieInfo({ movie }: { movie: MovieDetails }) {
  const t = useTranslations("Movie");
  const locale = useLocale();

  return (
    <>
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
          {movie.posterUrl && (
            <div className={styles.poster}>
              <Image src={movie.posterUrl} alt="" fill sizes="220px" />
            </div>
          )}
          <div className={styles.main}>
            <h1 className={movie.logoUrl ? styles.logo : styles.title}>
              {movie.logoUrl ? (
                <Image
                  src={movie.logoUrl}
                  alt={movie.title}
                  fill
                  sizes="440px"
                />
              ) : (
                movie.title
              )}
            </h1>
            <div className={styles.facts}>
              {movie.originalTitle !== movie.title && (
                <span>{movie.originalTitle}</span>
              )}
              <MovieMeta
                year={movie.year}
                runtime={movie.runtime}
                rating={movie.rating}
              />
            </div>
            <p className={styles.price}>{formatPrice(locale, movie.price)}</p>
            {/* Shows its place until the cart is ready. */}
            <Button disabled className={styles.addToCart}>
              {t("addToCart")}
            </Button>
          </div>
        </div>
      </section>
      <div className="container">
        {movie.genres.length > 0 && (
          <p className={styles.genres}>
            {movie.genres.map(({ name }) => name).join(", ")}
          </p>
        )}
        {movie.overview && <p className={styles.overview}>{movie.overview}</p>}
      </div>
    </>
  );
}
