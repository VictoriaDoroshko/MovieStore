const STORAGE_KEY = "moviestore_cart_id";

const listeners = new Set<() => void>();
// Keeps the cart working within the tab when localStorage is blocked.
let currentId: string | undefined;

const save = (id: string): string => {
  currentId = id;
  try {
    window.localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // Private mode or a full storage: the id lives until the page reloads.
  }
  return id;
};

const load = (): string | null => {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

/** Only the id is stored in the browser; the cart itself lives on the server. */
export const getOrCreateCartId = (): string =>
  load() ?? save(currentId ?? crypto.randomUUID());

/** Starts a new cart. Call after a successful order. */
export const resetCartId = (): void => {
  save(crypto.randomUUID());
  listeners.forEach((listener) => listener());
};

/** Notifies about changes in this tab and, through `storage`, in other tabs. */
export const subscribeCartId = (listener: () => void): (() => void) => {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};
