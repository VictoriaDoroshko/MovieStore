import { notFound } from "next/navigation";

/** Without this route, unknown URLs skip the translated not-found page. */
export default function UnknownPage() {
  notFound();
}
