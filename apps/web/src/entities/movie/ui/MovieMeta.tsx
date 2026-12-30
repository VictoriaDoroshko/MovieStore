import { useFormatter, useTranslations } from "next-intl";
import type { MovieSummary } from "@/entities/movie/model/types";
import styles from "./MovieMeta.module.scss";

type MovieMetaProps = Pick<MovieSummary, "year" | "rating">;

export function MovieMeta({ year, rating }: MovieMetaProps) {
  const t = useTranslations("Movie");
  const format = useFormatter();

  return (
    <p className={styles.root}>
      {year !== null && <span>{year}</span>}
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
