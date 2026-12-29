"use client";

import { Button } from "@repo/ui/Button";
import { useTranslations } from "next-intl";

export default function LocaleError({ retry }: { retry: () => void }) {
  const t = useTranslations("Error");

  return (
    <main className="container">
      <h1>{t("title")}</h1>
      <Button onClick={retry}>{t("retry")}</Button>
    </main>
  );
}
