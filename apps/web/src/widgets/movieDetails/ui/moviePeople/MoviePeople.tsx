import { useTranslations } from "next-intl";
import Image from "next/image";
import type { MovieDetails } from "@/entities/movie";
import styles from "./MoviePeople.module.scss";

export function MoviePeople({ movie }: { movie: MovieDetails }) {
  const t = useTranslations("Movie");

  return (
    <>
      {movie.directors.length > 0 && (
        <p className={styles.directors}>
          {t("directors", { names: movie.directors.join(", ") })}
        </p>
      )}
      <ul className={styles.cast}>
        {movie.cast.map(({ id, name, character, photoUrl }) => (
          <li key={id}>
            <div className={styles.photo}>
              {photoUrl ? (
                <Image src={photoUrl} alt="" fill sizes="150px" />
              ) : (
                <span aria-hidden="true">{name.charAt(0)}</span>
              )}
            </div>
            <p className={styles.name}>{name}</p>
            {character && <p className={styles.character}>{character}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}
