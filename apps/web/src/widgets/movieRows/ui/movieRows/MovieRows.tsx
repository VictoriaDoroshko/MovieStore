import { getLocale, getTranslations } from "next-intl/server";
import { orNull } from "@/shared/api/orNull";
import { getMovieRows } from "@/widgets/movieRows/model/getMovieRows";
import { MovieRow } from "@/widgets/movieRows/ui/movieRow/MovieRow";
import styles from "./MovieRows.module.scss";

export async function MovieRows() {
  const t = await getTranslations("Catalog");
  const rows = await orNull(getMovieRows(await getLocale()));

  if (!rows) return <p className={styles.message}>{t("unavailable")}</p>;

  return rows.map(({ key, title, movies, isRanked }) => (
    <MovieRow
      key={key}
      title={"list" in title ? t(title.list) : title.genre}
      movies={movies}
      isRanked={isRanked}
    />
  ));
}
