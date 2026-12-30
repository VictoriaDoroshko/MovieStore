"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./Slider.module.scss";

interface SliderProps {
  /** Id of the heading that names the list. */
  labelledBy: string;
  /** Makes the items wider, with room for a number next to each picture. */
  isRanked?: boolean;
  /** `<li>` elements. The slider sets their width. */
  children: ReactNode;
}

/**
 * A native scrolling list, so touch and trackpads work without any code. It
 * spans the whole page: items start at the content edge and run off the screen.
 */
export function Slider({
  labelledBy,
  isRanked = false,
  children,
}: SliderProps) {
  const t = useTranslations("Slider");
  const listRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ atStart: true, atEnd: false });

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const update = () => {
      // Scroll positions can be fractional, hence the 1px tolerance.
      const atStart = list.scrollLeft <= 1;
      const atEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - 1;
      setEdges((prev) =>
        prev.atStart === atStart && prev.atEnd === atEnd
          ? prev
          : { atStart, atEnd },
      );
    };

    list.addEventListener("scroll", update, { passive: true });
    // Also runs once right after observe().
    const observer = new ResizeObserver(update);
    observer.observe(list);
    return () => {
      list.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  const scrollPage = (direction: 1 | -1) => {
    const list = listRef.current;
    const [first, second] = list?.querySelectorAll("li") ?? [];
    if (!list || !first || !second) return;

    // Only whole items, so that a cut-off one is fully visible on the next page.
    const { left, width } = first.getBoundingClientRect();
    const itemWidth = second.getBoundingClientRect().left - left;
    const contentWidth = list.clientWidth - 2 * first.offsetLeft;
    const fitting = (contentWidth + itemWidth - width) / itemWidth;
    // The widths are fractional: 4.999 items are 5.
    const visibleItems = Math.max(1, Math.floor(fitting + 0.01));
    list.scrollBy({ left: direction * visibleItems * itemWidth });
  };

  const arrow = (direction: 1 | -1, label: string, isDisabled: boolean) => (
    <button
      type="button"
      className={`${styles.arrow} ${direction === 1 ? styles.next : styles.previous}`}
      aria-label={label}
      // Not `disabled`: the button would lose the keyboard focus at the edge.
      aria-disabled={isDisabled}
      onClick={() => scrollPage(direction)}
    >
      <svg
        aria-hidden="true"
        width="36"
        height="36"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={direction === 1 ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7"} />
      </svg>
    </button>
  );

  return (
    <div className={`${styles.root} ${isRanked ? styles.ranked : ""}`}>
      {arrow(-1, t("previous"), edges.atStart)}
      <ul ref={listRef} className={styles.list} aria-labelledby={labelledBy}>
        {children}
      </ul>
      {arrow(1, t("next"), edges.atEnd)}
    </div>
  );
}
