import type { Metadata } from "next";
import { Mulish } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { ACCENT_INIT_SCRIPT } from "@/features/theme";
import { env } from "@/shared/config/env";
import { routing } from "@/shared/i18n/routing";
import { Footer } from "@/widgets/footer";
import { Header } from "@/widgets/header";
import { ThemeProvider } from "@/app/providers/ThemeProvider";
import { StoreProvider } from "@/app/store/StoreProvider";
import "@/app/styles/globals.scss";

const mulish = Mulish({
  // latin-ext covers Slovak letters such as č, ľ and š.
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-mulish",
  display: "swap",
});

interface LayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LayoutProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Meta" });
  const title = t("title");
  return {
    metadataBase: new URL(env.siteUrl),
    // A page sets only its own name, and the template adds the store.
    title: { default: title, template: `%s | ${title}` },
    description: t("description"),
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    // The theme and accent scripts change <html> before hydration on purpose.
    <html lang={locale} className={mulish.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: ACCENT_INIT_SCRIPT }} />
      </head>
      <body>
        <NextIntlClientProvider>
          <ThemeProvider>
            <StoreProvider>
              <Header />
              {children}
              <Footer />
            </StoreProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
