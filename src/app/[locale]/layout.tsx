import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { AmbientBackground } from "@/components/AmbientBackground";
import { Locale } from "@/dictionaries";

export function generateStaticParams() {
  return [{ locale: "uz" }, { locale: "ru" }, { locale: "en" }];
}

async function LocaleShell({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const currentLocale = (["uz", "ru", "en"].includes(locale) ? locale : "uz") as Locale;

  return (
    <div className="relative min-h-screen flex flex-col">
      <AmbientBackground />
      <Navbar locale={currentLocale} />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-zinc-200/60 dark:border-zinc-800/60 py-6 text-center text-xs text-zinc-500">
        © 2026 Kitsune Studio • AI, Coding & Digital Solutions
      </footer>
    </div>
  );
}

export default function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <LocaleShell params={params}>{children}</LocaleShell>
    </Suspense>
  );
}