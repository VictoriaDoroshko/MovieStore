/** Runs at most `max` tasks at once; the rest wait in order. */
export const limitConcurrency = (max: number) => {
  let active = 0;
  const waiting: (() => void)[] = [];

  return async <T>(task: () => Promise<T>): Promise<T> => {
    if (active >= max) {
      // The finishing task hands its slot over, so `active` stays the same.
      await new Promise<void>((resolve) => waiting.push(resolve));
    } else {
      active += 1;
    }

    try {
      return await task();
    } finally {
      const next = waiting.shift();
      if (next) next();
      else active -= 1;
    }
  };
};
