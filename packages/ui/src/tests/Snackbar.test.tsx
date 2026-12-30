import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { Snackbar } from "../Snackbar";

describe("Snackbar", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("auto-dismisses with the latest onClose without restarting the timer", () => {
    const first = vi.fn();
    const latest = vi.fn();
    const { rerender } = render(<Snackbar message="Saved" onClose={first} />);

    vi.advanceTimersByTime(2000);
    rerender(<Snackbar message="Saved" onClose={latest} />);
    vi.advanceTimersByTime(1000);

    expect(first).not.toHaveBeenCalled();
    expect(latest).toHaveBeenCalledTimes(1);
  });
});
