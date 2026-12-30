import { useId } from "react";
import { MovieCard, type MovieSummary } from "@/entities/movie";
import { Slider } from "@/shared/ui/slider";
import styles from "./MovieRow.module.scss";

interface MovieRowProps {
  title: string;
  movies: MovieSummary[];
}

export function MovieRow({ title, movies }: MovieRowProps) {
  const titleId = useId();

  return (
    <section className={styles.row} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      <Slider labelledBy={titleId}>
        {movies.map((movie) => (
          <li key={movie.id}>
            <MovieCard movie={movie} />
          </li>
        ))}
      </Slider>
    </section>
  );
}
