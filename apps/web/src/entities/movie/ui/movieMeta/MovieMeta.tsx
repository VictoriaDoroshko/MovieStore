import { useFormatter, useTranslations } from "next-intl";
import type { MovieDetails } from "@/entities/movie/model/types";
import styles from "./MovieMeta.module.scss";

interface MovieMetaProps extends Pick<MovieDetails, "year" | "rating"> {
  /** Minutes. */
  runtime?: number | null;
}

export function MovieMeta({ year, rating, runtime = null }: MovieMetaProps) {
  const t = useTranslations("Movie");
  const format = useFormatter();

  return (
    <p className={styles.root}>
      {year !== null && <span>{year}</span>}
      {runtime !== null && (
        <span>
          {t("runtime", {
            hours: Math.floor(runtime / 60),
            minutes: runtime % 60,
          })}
        </span>
      )}
      {rating !== null && (
        <span>
          {t("rating", {
            value: format.number(rating, {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            }),
          })}
        </span>
      )}
    </p>
  );
}
