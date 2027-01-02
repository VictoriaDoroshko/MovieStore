"use client";

import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import styles from "./Tabs.module.scss";

interface TabsProps {
  /** Names the list of tabs for screen readers. */
  label: string;
  tabs: { id: string; label: string; content: ReactNode }[];
}

/** All the contents are in the page, so search engines see the hidden ones too. */
export function Tabs({ label, tabs }: TabsProps) {
  const baseId = useId();
  const [current, setCurrent] = useState(0);

  // Tab leads into the content, the arrows lead from one tab to another.
  const moveWithArrows = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const next = (current + step + tabs.length) % tabs.length;
    setCurrent(next);
    event.currentTarget.querySelectorAll("button")[next]?.focus();
  };

  return (
    <>
      <div
        role="tablist"
        aria-label={label}
        className={styles.list}
        onKeyDown={moveWithArrows}
      >
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`${baseId}-${tab.id}-tab`}
            aria-controls={`${baseId}-${tab.id}`}
            aria-selected={index === current}
            tabIndex={index === current ? 0 : -1}
            className={styles.tab}
            onClick={() => setCurrent(index)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab, index) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${baseId}-${tab.id}`}
          aria-labelledby={`${baseId}-${tab.id}-tab`}
          tabIndex={0}
          hidden={index !== current}
        >
          {tab.content}
        </div>
      ))}
    </>
  );
}
