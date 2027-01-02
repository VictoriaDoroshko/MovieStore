"use client";

import Image from "next/image";
import { useState } from "react";
import type { Trailer } from "@/entities/movie";
import { PlayIcon } from "@/shared/icons";
import { TrailerDialog } from "@/widgets/movieDetails/ui/trailerDialog/TrailerDialog";
import styles from "./MovieTrailers.module.scss";

/** YouTube loads only after a click. */
export function MovieTrailers({ trailers }: { trailers: Trailer[] }) {
  const [playing, setPlaying] = useState<Trailer | null>(null);

  return (
    <>
      <ul className={styles.list}>
        {trailers.map((trailer) => (
          <li key={trailer.key}>
            <button
              type="button"
              aria-label={trailer.name}
              className={styles.video}
              onClick={() => setPlaying(trailer)}
            >
              <Image
                src={`https://i.ytimg.com/vi/${trailer.key}/hqdefault.jpg`}
                alt=""
                fill
                sizes="(max-width: 700px) 100vw, 400px"
              />
              <span className={styles.play}>
                <PlayIcon />
              </span>
            </button>
            <p className={styles.name}>{trailer.name}</p>
          </li>
        ))}
      </ul>
      {playing && (
        <TrailerDialog trailer={playing} onClose={() => setPlaying(null)} />
      )}
    </>
  );
}
