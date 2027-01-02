import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Tabs } from "@/shared/ui/tabs";

const tab = (name: string) => screen.getByRole("tab", { name });
const openPanel = () => screen.getByRole("tabpanel").textContent;

beforeEach(() => {
  render(
    <Tabs
      label="Movie"
      tabs={[
        { id: "one", label: "One", content: "First" },
        { id: "two", label: "Two", content: "Second" },
      ]}
    />,
  );
});

afterEach(cleanup);

describe("Tabs", () => {
  it("shows the first content, then the one of the clicked tab", () => {
    expect(openPanel()).toBe("First");
    fireEvent.click(tab("Two"));
    expect(openPanel()).toBe("Second");
    expect(tab("Two").getAttribute("aria-selected")).toBe("true");
  });

  it("moves with the arrows and starts over at the end", () => {
    fireEvent.keyDown(tab("One"), { key: "ArrowRight" });
    expect(openPanel()).toBe("Second");
    expect(document.activeElement).toBe(tab("Two"));
    fireEvent.keyDown(tab("Two"), { key: "ArrowRight" });
    expect(openPanel()).toBe("First");
  });
});
