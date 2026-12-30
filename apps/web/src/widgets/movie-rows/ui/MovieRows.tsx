import { getLocale, getTranslations } from "next-intl/server";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { getMovieRows } from "@/widgets/movie-rows/model/getMovieRows";
import { MovieRow } from "./MovieRow";
import styles from "./MovieRows.module.scss";

/**
 * On a running site an error must reach Next.js: it then keeps serving the last
 * good page. During a build and in development there is no such page.
 */
/* eslint-disable turbo/no-undeclared-env-vars -- Next.js sets both itself. */
const hasNoEarlierPage = () =>
  process.env.NODE_ENV === "development" ||
  process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD;
/* eslint-enable turbo/no-undeclared-env-vars */

export async function MovieRows() {
  const t = await getTranslations("Catalog");
  const rows = await getMovieRows(await getLocale()).catch((error: unknown) => {
    if (!hasNoEarlierPage()) throw error;
    console.warn("The catalog API is not available:", error);
    return null;
  });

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
