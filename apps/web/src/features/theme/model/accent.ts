// No "use client" here: the server layout needs the script as a plain string.

export const ACCENTS = ["blue", "red", "amber"] as const;
export type Accent = (typeof ACCENTS)[number];

export const DEFAULT_ACCENT: Accent = "blue";
export const ACCENT_STORAGE_KEY = "moviestore_accent";

export const isAccent = (value: unknown): value is Accent =>
  ACCENTS.includes(value as Accent);

/** Runs in <head> before the first paint, so the saved accent never flashes. */
export const ACCENT_INIT_SCRIPT = `(function(){try{var a=localStorage.getItem("${ACCENT_STORAGE_KEY}");if(${JSON.stringify(ACCENTS)}.indexOf(a)>-1){document.documentElement.dataset.accent=a;}}catch(e){}})();`;
