import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/** Use these instead of `next/link` and `next/navigation`: they keep the locale. */
export const {
  Link,
  redirect,
  permanentRedirect,
  usePathname,
  useRouter,
  getPathname,
} = createNavigation(routing);
