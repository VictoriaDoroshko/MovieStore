import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LanguageSwitcher } from "@/features/language";
import messages from "@/shared/i18n/messages/en.json";
import type { AppLocale } from "@/shared/i18n/routing";

vi.mock("@/shared/i18n/navigation", () => ({
  usePathname: () => "/movie/603-the-matrix",
  getPathname: ({ href, locale }: { href: string; locale: string }) =>
    `/${locale}${href}`,
}));

const replace = vi.fn();

const renderSwitcher = (locale: AppLocale = "en") =>
  render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <LanguageSwitcher />
    </NextIntlClientProvider>,
  );

const trigger = () => screen.getByRole("button", { name: /^Language/ });
const option = (name: string) => screen.queryByRole("button", { name });

beforeEach(() => {
  vi.stubGlobal("location", { search: "?from=mail", replace });
});

afterEach(() => {
  cleanup();
  replace.mockClear();
  vi.unstubAllGlobals();
});

describe("LanguageSwitcher", () => {
  it.each([
    ["en", "EN"],
    ["uk", "UA"],
    ["sk", "SK"],
  ] as const)("shows %s as %s", (locale, code) => {
    renderSwitcher(locale);
    expect(trigger().textContent).toBe(code);
  });

  it("opens the list and marks the current language", () => {
    renderSwitcher();
    expect(option("English")).toBeNull();

    fireEvent.click(trigger());
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    expect(option("English")?.getAttribute("aria-current")).toBe("true");
    expect(option("Українська")?.hasAttribute("aria-current")).toBe(false);
  });

  it("opens the same page in the chosen language and keeps the query", () => {
    renderSwitcher();
    fireEvent.click(trigger());
    fireEvent.click(screen.getByRole("button", { name: "Українська" }));
    expect(replace).toHaveBeenCalledWith("/uk/movie/603-the-matrix?from=mail");
  });

  it("does not reload the page for the current language", () => {
    renderSwitcher();
    fireEvent.click(trigger());
    fireEvent.click(screen.getByRole("button", { name: "English" }));
    expect(replace).not.toHaveBeenCalled();
    expect(option("English")).toBeNull();
  });

  it("closes on Escape and returns the focus to the button", () => {
    renderSwitcher();
    fireEvent.click(trigger());
    fireEvent.keyDown(screen.getByRole("button", { name: "English" }), {
      key: "Escape",
    });
    expect(option("English")).toBeNull();
    expect(document.activeElement).toBe(trigger());
  });

  it("closes when the focus leaves it, but not when it moves inside", () => {
    renderSwitcher();
    fireEvent.click(trigger());
    act(() => trigger().focus());
    act(() => screen.getByRole("button", { name: "English" }).focus());
    expect(option("English")).not.toBeNull();

    act(() => screen.getByRole("button", { name: "English" }).blur());
    expect(option("English")).toBeNull();
  });
});
