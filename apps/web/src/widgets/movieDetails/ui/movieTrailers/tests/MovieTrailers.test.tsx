import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import messages from "@/shared/i18n/messages/en.json";
import { MovieTrailers } from "@/widgets/movieDetails/ui/movieTrailers/MovieTrailers";

const players = () =>
  [...document.querySelectorAll("iframe")].map(({ title }) => title);

beforeEach(() => {
  // jsdom has no modal dialogs.
  HTMLDialogElement.prototype.showModal = vi.fn(function (
    this: HTMLDialogElement,
  ) {
    this.open = true;
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  });
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <MovieTrailers
        trailers={[
          { key: "one", name: "Trailer 1" },
          { key: "two", name: "Trailer 2" },
        ]}
      />
    </NextIntlClientProvider>,
  );
});

afterEach(cleanup);

describe("MovieTrailers", () => {
  it("loads the clicked video, and only after the click", () => {
    expect(players()).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: "Trailer 2" }));
    expect(players()).toEqual(["Trailer 2"]);
  });

  it("removes the video after a click outside, but not inside", () => {
    fireEvent.click(screen.getByRole("button", { name: "Trailer 1" }));
    fireEvent.click(screen.getByText("Trailer 1", { selector: "dialog p" }));
    expect(players()).toEqual(["Trailer 1"]);
    fireEvent.click(screen.getByRole("dialog"));
    expect(players()).toEqual([]);
  });
});
