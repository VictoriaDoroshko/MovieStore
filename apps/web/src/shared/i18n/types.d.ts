import type en from "./messages/en.json";
import type { AppLocale } from "./routing";

// Makes a misspelled translation key or locale a type error.
declare module "next-intl" {
  interface AppConfig {
    Locale: AppLocale;
    Messages: typeof en;
  }
}
