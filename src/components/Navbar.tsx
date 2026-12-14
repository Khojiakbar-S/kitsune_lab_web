"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { Locale } from "@/dictionaries";
import { AuthButton } from "@/components/AuthButton";
import { KitsuneLogo } from "@/components/KitsuneLogo";

export function Navbar({ locale }: { locale: Locale }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200/70 dark:border-zinc-800/70 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href={`/${locale}`} className="group flex items-center gap-2.5 text-xl font-extrabold tracking-tight">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/10 ring-1 ring-orange-500/30 group-hover:ring-orange-500 transition">
            <KitsuneLogo className="h-6 w-6 transition-transform duration-300 group-hover:scale-110" />
          </div>
          <span className="bg-gradient-to-r from-zinc-900 to-zinc-600 dark:from-white dark:to-zinc-400 bg-clip-text text-transparent">
            Kitsune
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 p-0.5 text-xs font-medium">
            {(["uz", "ru", "en"] as Locale[]).map((lang) => (
              <Link
                key={lang}
                href={`/${lang}`}
                className={`rounded-md px-2 py-1 uppercase transition ${
                  locale === lang
                    ? "bg-orange-500 text-white shadow-sm"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                }`}
              >
                {lang}
              </Link>
            ))}
          </div>

          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 p-2 hover:border-orange-500/50 transition"
          >
            {mounted && (theme === "dark" ? <Sun className="h-4 w-4 text-orange-400" /> : <Moon className="h-4 w-4" />)}
          </button>

          <AuthButton locale={locale} />
        </div>
      </div>
    </header>
  );
}