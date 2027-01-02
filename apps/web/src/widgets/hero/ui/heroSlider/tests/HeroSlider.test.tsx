import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import messages from "@/shared/i18n/messages/en.json";
import { HeroSlider } from "@/widgets/hero/ui/heroSlider/HeroSlider";

const slides = ["Dune", "Digger", "Ebenezer"].map((title, index) => ({
  id: index + 1,
  slug: String(index + 1),
  title,
  posterUrl: null,
  backdropUrl: "https://image.tmdb.org/t/p/w1280/picture.jpg",
  logoUrl: null,
  year: 2026,
  rating: 7.4,
  price: 14.99,
}));

const renderHero = ({ isMotionReduced = false } = {}) => {
  vi.stubGlobal("matchMedia", () => ({
    matches: isMotionReduced,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <HeroSlider slides={slides} />
    </NextIntlClientProvider>,
  );
};

const currentTitle = () =>
  document.querySelector('[data-current="true"] h2')?.textContent;
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("HeroSlider", () => {
  it("shows the slides in turn and starts over", () => {
    renderHero();
    expect(currentTitle()).toBe("Dune");
    wait(7000);
    expect(currentTitle()).toBe("Digger");
    wait(7000);
    wait(7000);
    expect(currentTitle()).toBe("Dune");
  });

  it("stops and continues with the button", () => {
    renderHero();
    click("Pause");
    wait(20_000);
    expect(currentTitle()).toBe("Dune");
    click("Play");
    wait(7000);
    expect(currentTitle()).toBe("Digger");
  });

  it("does not move by itself with reduced motion", () => {
    renderHero({ isMotionReduced: true });
    wait(20_000);
    expect(currentTitle()).toBe("Dune");
  });

  it("goes back from the first slide to the last", () => {
    renderHero();
    click("Previous movie");
    expect(currentTitle()).toBe("Ebenezer");
  });

  it("gives a chosen slide its full time", () => {
    renderHero();
    wait(6000);
    click("Show Digger");
    wait(6000);
    expect(currentTitle()).toBe("Digger");
    wait(1000);
    expect(currentTitle()).toBe("Ebenezer");
  });
});
