import { getLocale } from "next-intl/server";
import { getTrending } from "@/entities/movie";
import { orNull } from "@/shared/api/orNull";
import { HeroSlider } from "@/widgets/hero/ui/heroSlider/HeroSlider";

const SLIDE_COUNT = 5;

/** The first trending movies that have a wide picture. */
export async function Hero() {
  // If the API is down, the rows below say so.
  const trending = (await orNull(getTrending(await getLocale()))) ?? [];
  const slides = trending
    .flatMap((movie) =>
      movie.backdropUrl ? [{ ...movie, backdropUrl: movie.backdropUrl }] : [],
    )
    .slice(0, SLIDE_COUNT);

  return slides.length > 0 && <HeroSlider slides={slides} />;
}
