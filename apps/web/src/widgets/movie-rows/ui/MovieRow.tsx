import { useId } from "react";
import { MovieCard, type MovieSummary } from "@/entities/movie";
import { Slider } from "@/shared/ui/slider";
import styles from "./MovieRow.module.scss";

interface MovieRowProps {
  title: string;
  movies: MovieSummary[];
  isRanked?: boolean;
}

export function MovieRow({ title, movies, isRanked = false }: MovieRowProps) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      <Slider labelledBy={titleId} isRanked={isRanked}>
        {movies.map((movie, index) => (
          <li key={movie.id} className={isRanked ? styles.ranked : undefined}>
            {isRanked && <span className={styles.rank}>{index + 1}</span>}
            <MovieCard movie={movie} />
          </li>
        ))}
      </Slider>
    </section>
  );
}
