import { useTranslations } from "next-intl";
import type { MovieDetails } from "@/entities/movie";
import { Tabs } from "@/shared/ui/tabs";
import { MoviePeople } from "@/widgets/movieDetails/ui/moviePeople/MoviePeople";
import { MovieTrailers } from "@/widgets/movieDetails/ui/movieTrailers/MovieTrailers";
import styles from "./MovieTabs.module.scss";

export function MovieTabs({ movie }: { movie: MovieDetails }) {
  const t = useTranslations("Movie");

  const tabs = [
    {
      id: "description",
      label: t("description"),
      content: (
        <>
          {movie.genres.length > 0 && (
            <p className={styles.genres}>
              {movie.genres.map(({ name }) => name).join(", ")}
            </p>
          )}
          {movie.overview && (
            <p className={styles.overview}>{movie.overview}</p>
          )}
        </>
      ),
    },
  ];
  if (movie.trailers.length > 0) {
    tabs.push({
      id: "trailers",
      label: t("trailers"),
      content: <MovieTrailers trailers={movie.trailers} />,
    });
  }
  if (movie.cast.length > 0 || movie.directors.length > 0) {
    tabs.push({
      id: "people",
      label: t("people"),
      content: <MoviePeople movie={movie} />,
    });
  }

  return (
    <div className="container">
      <Tabs label={movie.title} tabs={tabs} />
    </div>
  );
}
